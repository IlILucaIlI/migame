<?php
session_start();
require "config.php";

$message = '';

if(isset($_POST['entrar'])){
    $usuario = $_POST['usuario'];
    $password = $_POST['password'];

    $sql = "SELECT * FROM usuarios WHERE usuario='$usuario' AND password='$password' LIMIT 1";
    $result = $conn->query($sql);

    if($result->num_rows === 1){
        $_SESSION['usuario'] = $usuario;
        header("Location: intro.html"); // Redirige a intro.html
        exit();
    } else {
        $message = "Usuario o contraseña incorrecta";
    }
}
?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Login</title>
    <style>
        body { font-family: Arial; background: #f2f2f2; display:flex; justify-content:center; align-items:center; height:100vh; }
        .container { background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 0 10px #aaa; width: 300px; }
        input { width: 100%; padding: 10px; margin: 5px 0; }
        button { width: 100%; padding: 10px; margin: 5px 0; cursor: pointer; }
        .message { color: red; font-size: 14px; text-align:center; }
        a { display:block; text-align:center; margin-top:10px; text-decoration:none; color: #333; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Login</h2>
        <?php if($message) echo "<p class='message'>$message</p>"; ?>
        <form method="POST">
            <input type="text" name="usuario" placeholder="Usuario" required>
            <input type="password" name="password" placeholder="Contraseña" required>
            <button type="submit" name="entrar">Entrar</button>
        </form>
        <a href="registrar.php">Registrarse</a>
    </div>
</body>
</html>
