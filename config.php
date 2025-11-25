<?php
$servername = "localhost";
$username = "root"; // Por defecto XAMPP
$password = "";     // Por defecto XAMPP
$dbname = "login_db";

// Crear conexión
$conn = new mysqli($servername, $username, $password, $dbname);

// Revisar conexión
if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}
?>
