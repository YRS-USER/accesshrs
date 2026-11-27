
<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

$mail = new PHPMailer(true);

try {

    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;

    $mail->Username   = 'admin@yrsinfotech.com';
    $mail->Password   = 'lino fcoa vkfv ytuo';

    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;

    $mail->setFrom('admin@yrsinfotech.com', 'AccessHRS Website');

    $mail->addAddress('admin@yrsinfotech.com');

    $mail->isHTML(true);
    $mail->Subject = 'SMTP Testing';
    $mail->Body    = 'Testing email delivery from AccessHRS website.';

    $mail->send();

    echo 'Email sent successfully!';

} catch (Exception $e) {

    echo "Email failed: {$mail->ErrorInfo}";

}
?>
