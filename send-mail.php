<?php
// ==========================================================================
// ACCESS INTERNATIONAL (accesshrs.com) — SECURE FORM & CV ATTACHMENT HANDLER
// Compatible with Hostinger PHP 8.x mail()
// ==========================================================================

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: contact.html');
    exit;
}

// 1. Honeypot Anti-Spam Check
if (!empty($_POST['website_url'])) {
    header('Location: contact.html?status=success');
    exit;
}

// 2. Sanitize Inputs and accept only the two forms shown on the contact page.
$formType = ($_POST['form_type'] ?? '') === 'Candidate CV Submission'
    ? 'Candidate CV Submission'
    : 'Employer Inquiry';
$name     = htmlspecialchars(strip_tags(trim($_POST['name'] ?? '')));
$company  = htmlspecialchars(strip_tags(trim($_POST['company'] ?? '')));
$email    = filter_var(trim($_POST['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$phone    = htmlspecialchars(strip_tags(trim($_POST['phone'] ?? '')));
$service  = htmlspecialchars(strip_tags(trim($_POST['service'] ?? '')));
$location = htmlspecialchars(strip_tags(trim($_POST['location'] ?? '')));
$message  = htmlspecialchars(strip_tags(trim($_POST['message'] ?? '')));
$redirectTab = ($formType === 'Candidate CV Submission') ? 'type=candidate&' : 'type=employer&';

$requiredDetailsMissing = empty($name) || !filter_var($email, FILTER_VALIDATE_EMAIL) || empty($phone)
    || empty($company) || empty($service) || empty($location);
if ($formType === 'Employer Inquiry' && empty($message)) {
    $requiredDetailsMissing = true;
}

if ($requiredDetailsMissing) {
    header("Location: contact.html?{$redirectTab}status=validation-error");
    exit;
}

$to      = 'info@accesshrs.com';
$subjectName = trim(preg_replace('/[\r\n]+/', ' ', $name));
$subject = "[Access International] {$formType} — {$subjectName}";
$from    = 'noreply@accesshrs.com';

$bodyText  = "New Website Submission — Access International\n";
$bodyText .= "==================================================\n";
$bodyText .= "Inquiry Type : {$formType}\n";
$bodyText .= "Name         : {$name}\n";
$bodyText .= "Org / Role   : {$company}\n";
$bodyText .= "Email        : {$email}\n";
$bodyText .= "Phone        : {$phone}\n";
$bodyText .= "Sector/Svc   : {$service}\n";
$bodyText .= "Location     : {$location}\n\n";
$bodyText .= "Details / Notes:\n{$message}\n";

// 3. Handle Optional CV File Attachment (Candidate Tab)
$hasAttachment = false;
if ($formType === 'Candidate CV Submission') {
    if (!isset($_FILES['cv_file']) || $_FILES['cv_file']['error'] !== UPLOAD_ERR_OK) {
        header("Location: contact.html?{$redirectTab}status=upload-error");
        exit;
    }

    $allowedExts = ['pdf', 'doc', 'docx'];
    $fileName    = preg_replace('/[^A-Za-z0-9._-]/', '_', basename($_FILES['cv_file']['name']));
    $fileExt     = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
    $fileSize    = $_FILES['cv_file']['size'];

    if (!in_array($fileExt, $allowedExts, true) || $fileSize > 5 * 1024 * 1024) {
        header("Location: contact.html?{$redirectTab}status=upload-error");
        exit;
    }

    $fileTmpPath = $_FILES['cv_file']['tmp_name'];
    $fileContent = chunk_split(base64_encode(file_get_contents($fileTmpPath)));
    $mimeType    = mime_content_type($fileTmpPath) ?: 'application/octet-stream';
    $hasAttachment = true;
}

// 4. Construct MIME Email Headers & Send
$boundary = md5(uniqid((string)time(), true));

$safeName = trim(preg_replace('/[\r\n]+/', ' ', $name));
$safeEmail = str_replace(["\r", "\n"], '', $email);
$headers  = "From: Access International <{$from}>\r\n";
$headers .= "Reply-To: {$safeName} <{$safeEmail}>\r\n";
$headers .= "MIME-Version: 1.0\r\n";

if ($hasAttachment) {
    $headers .= "Content-Type: multipart/mixed; boundary=\"{$boundary}\"\r\n";

    $emailBody  = "--{$boundary}\r\n";
    $emailBody .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $emailBody .= "Content-Transfer-Encoding: 7bit\r\n\r\n";
    $emailBody .= $bodyText . "\r\n\r\n";

    $emailBody .= "--{$boundary}\r\n";
    $emailBody .= "Content-Type: {$mimeType}; name=\"{$fileName}\"\r\n";
    $emailBody .= "Content-Disposition: attachment; filename=\"{$fileName}\"\r\n";
    $emailBody .= "Content-Transfer-Encoding: base64\r\n\r\n";
    $emailBody .= $fileContent . "\r\n";
    $emailBody .= "--{$boundary}--";
} else {
    $headers  .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $emailBody = $bodyText;
}

if (mail($to, $subject, $emailBody, $headers)) {
    header("Location: contact.html?{$redirectTab}status=success");
} else {
    error_log('[Access HR] mail() failed; configure an SMTP relay for this PHP server.');
    header("Location: contact.html?{$redirectTab}status=delivery-error");
}
exit;
