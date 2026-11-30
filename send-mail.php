<?php
// Adjust this path to wherever your PHPMailer files are located
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

use PHPMailer\PHPMailer\PHPMailer;

// Update these paths to match your directory structure
require_once __DIR__ . '/vendor/phpmailer/phpmailer/src/Exception.php';
require_once __DIR__ . '/vendor/phpmailer/phpmailer/src/PHPMailer.php';
require_once __DIR__ . '/vendor/phpmailer/phpmailer/src/SMTP.php';
$formType = trim($_POST['form_type'] ?? 'Employer Inquiry');
$isCandidate = stripos($formType, 'candidate') !== false;
$contactType = $isCandidate ? 'candidate' : 'employer';
$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$company = trim($_POST['company'] ?? '');
$service = trim($_POST['service'] ?? '');
$location = trim($_POST['location'] ?? '');
$message = trim($_POST['message'] ?? '');

function returnToContact(string $status, string $type): void
{
    header('Location: contact.html?type=' . rawurlencode($type) . '&status=' . rawurlencode($status));
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    returnToContact('error', $contactType);
}

// Silently discard automated submissions caught by the form's honeypot.
if (!empty($_POST['website_url'])) {
    returnToContact('success', $contactType);
}

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $phone === '' || $service === '' || $location === '' || $company === '' || (!$isCandidate && $message === '')) {
    returnToContact('validation-error', $contactType);
}

$cvPath = null;
$cvName = null;
if ($isCandidate) {
    $cv = $_FILES['cv_file'] ?? null;
    $allowedExtensions = ['pdf', 'doc', 'docx'];
    $extension = $cv ? strtolower(pathinfo($cv['name'] ?? '', PATHINFO_EXTENSION)) : '';
    if (!$cv || ($cv['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || ($cv['size'] ?? 0) > 5 * 1024 * 1024 || !in_array($extension, $allowedExtensions, true) || !is_uploaded_file($cv['tmp_name'] ?? '')) {
        returnToContact('upload-error', $contactType);
    }
    $cvPath = $cv['tmp_name'];
    $cvName = basename($cv['name']);
}

$mail = new PHPMailer(true);

try {
    // Server settings - USE THE SAME SETTINGS FROM YOUR WORKING FORM
    $mail->isSMTP();
    $mail->Host       = 'smtp.hostinger.com'; 
    $mail->SMTPAuth   = true;
    $mail->Username   = 'admin@yrsinfotech.com';
    $mail->Password   = 'Yrsinfotec5@123';
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;

    // Recipients
    // Keep the From address on the authenticated sending domain; only the
    // display name is branded as Access International.
    $mail->setFrom('admin@yrsinfotech.com', 'Access International');
    $mail->addAddress('kkumaraan45@gmail.com');
    $mail->addReplyTo($email, $name);

    // Include the fields shared by both inquiry forms, then attach the CV
    // when the candidate form is used.
    $mail->isHTML(false);
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    $mail->Subject = $isCandidate
        ? 'Candidate application | Access International'
        : 'Staffing inquiry | Access International';
    $mail->Body = ($isCandidate
        ? "A candidate submitted an application through the Access International website.\n\n"
        : "An employer submitted a staffing inquiry through the Access International website.\n\n")
        . "Contact details\n"
        . "Name: {$name}\n"
        . "Email: {$email}\n"
        . "Phone: {$phone}\n"
        . ($isCandidate ? "Current role / specialty: {$company}\n" : "Company / organization: {$company}\n")
        . ($isCandidate ? "Industry sector: {$service}\n" : "Service required: {$service}\n")
        . ($isCandidate ? "Preferred destination: {$location}\n" : "Hiring location: {$location}\n")
        . "\nAdditional details\n"
        . ($message !== '' ? $message : 'No additional details provided.');

    if ($cvPath && $cvName) {
        $mail->addAttachment($cvPath, $cvName);
    }

    $mail->send();
    returnToContact('success', $contactType);
} catch (\Throwable $e) {
    error_log('[AccessHR] ' . ($isCandidate ? 'Candidate CV' : 'Employer') . ' mail failed: ' . $e->getMessage() . ' | ' . $mail->ErrorInfo);
    returnToContact('delivery-error', $contactType);
}
