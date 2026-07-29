/**
 * Bonafide Certificate PDF Generator
 * Generates a printable HTML page that the browser can save as PDF.
 */

interface BonafideData {
  studentName: string;
  rollNumber?: string;
  department?: string;
  semester?: string | number;
  purpose: string;
  approvedDate: string;
  requestId: string;
  institutionName?: string;
}

export function generateBonafidePDF(data: BonafideData): void {
  const institution = data.institutionName || "College of Engineering & Technology";
  const approvedDate = new Date(data.approvedDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bonafide Certificate - ${data.studentName}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Times New Roman', serif; background: #fff; color: #000; padding: 40px; }
    .page { max-width: 750px; margin: 0 auto; border: 3px double #1a237e; padding: 40px; min-height: 90vh; }
    .header { text-align: center; border-bottom: 2px solid #1a237e; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { font-size: 14px; color: #1a237e; letter-spacing: 2px; text-transform: uppercase; font-weight: bold; margin-bottom: 4px; }
    .institution { font-size: 26px; font-weight: bold; color: #1a237e; margin-bottom: 4px; }
    .subtitle { font-size: 13px; color: #444; }
    .cert-title { text-align: center; margin: 30px 0; }
    .cert-title h2 { font-size: 22px; letter-spacing: 4px; text-decoration: underline; color: #1a237e; }
    .cert-no { text-align: right; font-size: 12px; color: #666; margin-bottom: 20px; }
    .body-text { font-size: 15px; line-height: 2.2; text-align: justify; }
    .highlight { font-weight: bold; border-bottom: 1px dotted #000; padding-bottom: 1px; }
    .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .table td { padding: 8px 12px; font-size: 14px; vertical-align: top; }
    .table td:first-child { font-weight: bold; width: 180px; }
    .stamp { display: flex; justify-content: space-between; margin-top: 60px; align-items: flex-end; }
    .seal { width: 100px; height: 100px; border: 2px solid #1a237e; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; text-align: center; color: #1a237e; font-weight: bold; }
    .sign-block { text-align: center; }
    .sign-line { border-top: 1px solid #000; width: 200px; margin-bottom: 6px; }
    .sign-title { font-size: 13px; font-weight: bold; }
    .sign-subtitle { font-size: 12px; color: #444; }
    .footer { text-align: center; margin-top: 30px; font-size: 11px; color: #888; border-top: 1px solid #ccc; padding-top: 10px; }
    @media print {
      body { padding: 0; }
      .page { border: 3px double #000; margin: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="text-align:center; margin-bottom:20px;">
    <button onclick="window.print()" style="padding:10px 30px; background:#1a237e; color:#fff; border:none; border-radius:4px; font-size:14px; cursor:pointer;">
      🖨️ Print / Save as PDF
    </button>
  </div>

  <div class="page">
    <div class="header">
      <div class="logo">Affiliated to State University | NAAC Accredited</div>
      <div class="institution">${institution}</div>
      <div class="subtitle">Department of Engineering &amp; Technology | Established 1985</div>
    </div>

    <div class="cert-no">Certificate No: BON/${data.requestId.slice(-6).toUpperCase()}/${new Date().getFullYear()}</div>

    <div class="cert-title">
      <h2>BONAFIDE CERTIFICATE</h2>
    </div>

    <p class="body-text">
      This is to certify that <span class="highlight">${data.studentName}</span> is a bonafide student of this institution.
      The details of the student are as follows:
    </p>

    <table class="table">
      <tr><td>Full Name</td><td>: ${data.studentName}</td></tr>
      ${data.rollNumber ? `<tr><td>Roll Number</td><td>: ${data.rollNumber}</td></tr>` : ""}
      ${data.department ? `<tr><td>Department</td><td>: ${data.department}</td></tr>` : ""}
      ${data.semester ? `<tr><td>Semester</td><td>: ${data.semester}</td></tr>` : ""}
      <tr><td>Purpose</td><td>: ${data.purpose}</td></tr>
      <tr><td>Date of Issue</td><td>: ${approvedDate}</td></tr>
    </table>

    <p class="body-text" style="margin-top:20px;">
      This certificate is issued for the purpose of <span class="highlight">${data.purpose}</span> 
      and is valid as on the date of issue.
    </p>

    <p class="body-text" style="margin-top: 12px;">
      We wish the student all success in his/her endeavors.
    </p>

    <div class="stamp">
      <div class="seal">OFFICIAL<br/>SEAL</div>
      <div class="sign-block">
        <div class="sign-line"></div>
        <div class="sign-title">Principal / HOD</div>
        <div class="sign-subtitle">${institution}</div>
        <div class="sign-subtitle">${approvedDate}</div>
      </div>
    </div>

    <div class="footer">
      This is a computer-generated certificate. | EduERP Management System | ${new Date().getFullYear()}
    </div>
  </div>
</body>
</html>`;

  const win = window.open("", "_blank", "width=900,height=700");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}
