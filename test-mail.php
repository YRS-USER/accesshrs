
<?php

$to = "recipient@company.com";
$subject = "PHP Mail Test";
$message = "Testing PHP mail functionality.";

$headers = "From: Website <noreply@yourdomain.com>\r\n";
$headers .= "Reply-To: support@yourdomain.com\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

$result = mail($to, $subject, $message, $headers);

if ($result) {
    echo "Mail accepted by the server.";
} else {
    echo "Mail sending failed.";
}
?>
