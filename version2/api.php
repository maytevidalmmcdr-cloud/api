<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

$host = "fdb1028.awardspace.net";
$usuario = "4803579_crud";
$password = "maychis1307";
$bd = "4803579_crud";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$bd;charset=utf8", $usuario, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión: " . $e->getMessage()]);
    exit;
}

$accion = $_GET["accion"] ?? "";
$datos  = json_decode(file_get_contents("php://input"), true);

if ($accion === "listar") {
    $stmt = $pdo->query("SELECT * FROM productos ORDER BY id DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));

} elseif ($accion === "insertar") {
    $stmt = $pdo->prepare("INSERT INTO productos (nombre, precio, stock) VALUES (:nombre, :precio, :stock)");
    $stmt->execute([
        ":nombre" => $datos["nombre"],
        ":precio" => $datos["precio"],
        ":stock"  => $datos["stock"]
    ]);
    echo json_encode(["ok" => true, "mensaje" => "Producto agregado"]);

} elseif ($accion === "actualizar") {
    $stmt = $pdo->prepare("UPDATE productos SET nombre = :nombre, precio = :precio, stock = :stock WHERE id = :id");
    $stmt->execute([
        ":id"     => $datos["id"],
        ":nombre" => $datos["nombre"],
        ":precio" => $datos["precio"],
        ":stock"  => $datos["stock"]
    ]);
    echo json_encode(["ok" => true, "mensaje" => "Producto actualizado"]);

} elseif ($accion === "eliminar") {
    $stmt = $pdo->prepare("DELETE FROM productos WHERE id = :id");
    $stmt->execute([":id" => $datos["id"]]);
    echo json_encode(["ok" => true, "mensaje" => "Producto eliminado"]);

} else {
    echo json_encode(["error" => "Acción no válida"]);
}
?>