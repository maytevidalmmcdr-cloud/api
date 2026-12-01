<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Datos de conexión a MySQL en AwardSpace
$host = "fdb1028.awardspace.net";
$db   = "4803579_crud";
$user = "4803579_crud";
$pass = "maychis1307";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión: " . $e->getMessage()]);
    exit;
}

$accion = $_GET['accion'] ?? '';
$datos  = json_decode(file_get_contents("php://input"), true) ?? [];

switch ($accion) {
    case 'listar':
        $stmt = $pdo->query("SELECT id, nombre, precio, stock FROM productos ORDER BY id DESC");
        echo json_encode($stmt->fetchAll());
        break;

    case 'insertar':
        $stmt = $pdo->prepare("INSERT INTO productos (nombre, precio, stock) VALUES (:nombre, :precio, :stock)");
        $stmt->execute([
            ':nombre' => $datos['nombre'] ?? '',
            ':precio' => $datos['precio'] ?? 0,
            ':stock'  => $datos['stock'] ?? 0
        ]);
        echo json_encode(["ok" => true, "id" => $pdo->lastInsertId()]);
        break;

    case 'actualizar':
        $stmt = $pdo->prepare("UPDATE productos SET nombre = :nombre, precio = :precio, stock = :stock WHERE id = :id");
        $stmt->execute([
            ':id'     => $datos['id'] ?? 0,
            ':nombre' => $datos['nombre'] ?? '',
            ':precio' => $datos['precio'] ?? 0,
            ':stock'  => $datos['stock'] ?? 0
        ]);
        echo json_encode(["ok" => true]);
        break;

    case 'eliminar':
        $stmt = $pdo->prepare("DELETE FROM productos WHERE id = :id");
        $stmt->execute([':id' => $datos['id'] ?? 0]);
        echo json_encode(["ok" => true]);
        break;

    default:
        http_response_code(400);
        echo json_encode(["error" => "Acción no válida"]);
        break;
}