<?php
// Adjust this path to wherever your PHPMailer files are located
ini_set('display_errors', 1);
error_reporting(E_ALL);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Update these paths to match your directory structure
require_once __DIR__ . '/vendor/phpmailer/phpmailer/src/Exception.php';
require_once __DIR__ . '/vendor/phpmailer/phpmailer/src/PHPMailer.php';
require_once __DIR__ . '/vendor/phpmailer/phpmailer/src/SMTP.php';
// ... rest of your code ...

$name = $_POST['name'];
$email = $_POST['email'];
$phone = $_POST['phone'];
$message = $_POST['message'];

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
    $mail->setFrom('admin@yrsinfotech.com', 'Website Enquiry');
    //$mail->addAddress('15murugesh@yrsinfotech.com');
    //$mail->addAddress('15murugesh@gmail.com');
    $mail->addAddress('kkumaraan45@gmail.com');
    
    $mail->addReplyTo($email, $name); // This allows you to reply directly to the customer

    // Content
    $mail->isHTML(false); // Set to true if you want to use HTML body
    $mail->Subject = 'New Website Enquiry';
    $mail->Body    = "Name: $name\nEmail: $email\nPhone: $phone\nMessage: $message\nCompany: $company\nLocation: $location\nService Required: $servicerequired";

    $mail->Subject = 'New Candidate';
    $mail->Body    = "Name: $name\nEmail: $email\nPhone: $phone\nMessage: $message\nIndustry Sector: $industrysector\nLocation: $location\nSpeciality: $speciality\nCV: $cv";

    $mail->send();
   
    echo "Message Sent Successfully";
} catch (Exception $e) {
    echo "Message Failed. Mailer Error: {$mail->ErrorInfo}";
}
 header('Location:/accesshrs-redesign/index.html');
?>
