
<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/vendor/autoload.php';

$mail = new PHPMailer(true);

try {

$mail->SMTPDebug=2;
$mail->Debugoutput='html';

    // Gmail SMTP settings
    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = 'admin@yrsinfotech.com';
    $mail->Password   = 'linofcoavkfvytuo';

    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;

    // Sender and receiver
    $mail->setFrom('admin@yrsinfotech.com', 'Access HRS');
    $mail->addAddress('admin@yrsinfotech.com');

    // Email content
    $mail->isHTML(true);
    $mail->Subject = 'Access HRS Email Test';
    $mail->Body    = '<h2>Access HRS</h2>
                      <p>Gmail SMTP is working successfully!</p>';

    $mail->send();

    echo "SUCCESS: Email sent successfully!";

} catch (Exception $e) {

    error_log("Mailer Error: " . $mail->ErrorInfo);

    echo "ERROR: Email could not be sent.";
}
