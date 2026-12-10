/**
 * 소단위전공 조사 수집용 Apps Script (학생 설문 + 학과 CQI 공용)
 *
 * 설치
 * 1) 새 구글 스프레드시트를 만들고 [확장 프로그램 > Apps Script]를 엽니다.
 * 2) 이 코드를 전부 붙여 넣고 저장합니다.
 * 3) [배포 > 새 배포 > 웹 앱] : 실행 계정 "나", 액세스 권한 "모든 사용자"로 배포합니다.
 * 4) 발급된 웹 앱 URL(…/exec)을 두 페이지(index.html)의 CONFIG.ENDPOINT 에 똑같이 붙여 넣습니다.
 *    - 학생 설문과 학과 CQI가 같은 스프레드시트의 서로 다른 시트에 쌓입니다.
 *
 * 익명성: 학생 응답은 이름·학번·이메일·IP를 받지 않고 날짜만 기록합니다.
 *         학과 CQI는 후속 논의를 위해 작성자 정보를 선택 입력받습니다.
 */
var STUDENT_SHEET = '학생응답';
var STUDENT_HEADER = ['제출일', '응답ID', '학과', '참여경험', '선택 과정', '의견 카테고리', '관련 과정', '상세 의견'];
var DEPT_SHEET = '학과CQI';
var DEPT_HEADER = ['제출일', '응답ID', '구분', '학과', '운영여부', '응답내용', '작성자', '구분(직)', '연락처'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.kind === 'dept') {
      appendRows(DEPT_SHEET, DEPT_HEADER, deptRows(d));
    } else {
      appendRows(STUDENT_SHEET, STUDENT_HEADER, studentRows(d));
    }
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function today() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
}

function studentRows(d) {
  var day = today();
  var courses = clean((d.courses || []).join(', '));
  return (d.opinions || []).slice(0, 20).map(function (o) {
    return [day, clean(d.id), clean(d.dept), clean(d.exp), courses,
            clean(o.cat), clean((o.rel || []).join(', ')), clean(o.text)];
  });
}

function deptRows(d) {
  var day = today();
  var a = d.author || {};
  var au = [clean(a.name), clean(a.role), clean(a.contact)];
  var ov = d.operating ? '운영중' : '미운영';
  var rows = [];
  if (d.operating) {
    var c = d.cqi || {};
    for (var k in c) {
      rows.push([day, clean(d.id), '개편CQI', clean(d.dept), ov,
                 clean('[' + k + '] ' + (c[k].text || '')), au[0], au[1], au[2]]);
    }
  } else {
    var nf = d.newform || {};
    var body = [
      ['운영의향', nf.intent], ['희망과정', nf.name], ['구성교과목', nf.subjects],
      ['필요성', nf.reason], ['필요지원', nf.support]
    ].filter(function (x) { return x[1]; })
     .map(function (x) { return '[' + x[0] + '] ' + x[1]; }).join('\n');
    rows.push([day, clean(d.id), '신설수요', clean(d.dept), ov, clean(body), au[0], au[1], au[2]]);
  }
  return rows;
}

function appendRows(name, header, rows) {
  if (!rows.length) return;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) { sh.appendRow(header); sh.setFrozenRows(1); }
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, header.length).setValues(rows);
}

/** 길이 제한 + 수식으로 해석될 수 있는 입력 무력화 */
function clean(v) {
  v = String(v == null ? '' : v).slice(0, 3000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

/**
 * 경과 보기(관리자) 데이터 제공. 페이지에서 JSONP로 호출합니다.
 *   ...?type=student (또는 dept)&callback=함수명
 * 주의: 이 주소는 "모든 사용자" 접근으로 배포되므로, 주소를 아는 사람은 응답 데이터를 읽을 수 있습니다.
 *       페이지의 비밀번호(1464)는 화면을 가리는 용도이며 데이터 자체를 보호하지 않습니다.
 */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.type) {
    var isDept = (p.type === 'dept');
    var name = isDept ? DEPT_SHEET : STUDENT_SHEET;
    var header = isDept ? DEPT_HEADER : STUDENT_HEADER;
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(name);
    var rows = [];
    if (sh && sh.getLastRow() > 1) {
      rows = sh.getRange(2, 1, sh.getLastRow() - 1, header.length).getValues()
               .map(function (r) { return r.map(function (c) { return c == null ? '' : String(c); }); });
    }
    var out = JSON.stringify({ header: header, rows: rows });
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + out + ')')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput('소단위전공 조사 수집 주소가 정상 동작 중입니다.');
}
