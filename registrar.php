<?php
require "config.php";

$message = '';

if(isset($_POST['registrar'])){
    $usuario = $_POST['usuario'];
    $password = $_POST['password'];
    $email = $_POST['email'];

    // Comprobar si el usuario ya existe
    $check = "SELECT * FROM usuarios WHERE usuario='$usuario'";
    $res = $conn->query($check);

    if($res->num_rows > 0){
        $message = "El usuario ya existe";
    } else {
        $sql = "INSERT INTO usuarios (usuario, password, email) VALUES ('$usuario', '$password', '$email')";
        if($conn->query($sql) === TRUE){
            $message = "Registro exitoso, ahora puedes <a href='login.php'>entrar</a>";
        } else {
            $message = "Error al registrar usuario";
        }
    }
}
?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Registro</title>
    <style>
        body { font-family: Arial; background: #f2f2f2; display:flex; justify-content:center; align-items:center; height:100vh; }
        .container { background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 0 10px #aaa; width: 300px; }
        input { width: 100%; padding: 10px; margin: 5px 0; }
        button { width: 100%; padding: 10px; margin: 5px 0; cursor: pointer; }
        .message { color: red; font-size: 14px; text-align:center; }
        a { text-decoration:none; color: #333; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Registrar</h2>
        <?php if($message) echo "<p class='message'>$message</p>"; ?>
        <form method="POST">
            <input type="text" name="usuario" placeholder="Usuario" required>
            <input type="password" name="password" placeholder="Contraseña" required>
            <input type="email" name="email" placeholder="Email">
            <button type="submit" name="registrar">Registrar</button>
        </form>
        <a href="login.php">Volver al login</a>
    </div>
</body>
</html>
