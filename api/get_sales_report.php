<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$conn = getDBConnection();
if (!$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed. Please check your database configuration.'
    ]);
    exit;
}

// Expect YYYY-MM-DD
$start = isset($_GET['start']) ? trim($_GET['start']) : '';
$end = isset($_GET['end']) ? trim($_GET['end']) : '';

if ($start === '' || $end === '') {
    echo json_encode([
        'success' => false,
        'message' => 'Start and end date are required (YYYY-MM-DD).'
    ]);
    closeDBConnection($conn);
    exit;
}

// Basic validation
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $start) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $end)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid date format. Use YYYY-MM-DD.'
    ]);
    closeDBConnection($conn);
    exit;
}

// Build date-time range: [start 00:00:00, end 23:59:59]
$startDt = $start . ' 00:00:00';
$endDt = $end . ' 23:59:59';

// Only count completed + paid orders as "sales"
$where = "o.status = 'completed' AND o.payment_status = 'paid' AND o.created_at BETWEEN ? AND ?";

$conn->autocommit(false);
try {
    // Summary
    $summarySql = "
        SELECT
            COUNT(*) AS orders,
            COALESCE(SUM(o.total_amount), 0) AS revenue,
            COALESCE(SUM(CASE WHEN o.payment_method = 'cash' THEN o.total_amount ELSE 0 END), 0) AS cash_total,
            COALESCE(SUM(CASE WHEN o.payment_method = 'transfer' THEN o.total_amount ELSE 0 END), 0) AS transfer_total,
            COALESCE(SUM(CASE WHEN o.payment_method = 'card' THEN o.total_amount ELSE 0 END), 0) AS card_total
        FROM orders o
        WHERE $where
    ";
    $stmt = $conn->prepare($summarySql);
    $stmt->bind_param("ss", $startDt, $endDt);
    $stmt->execute();
    $summaryRes = $stmt->get_result();
    $summaryRow = $summaryRes ? $summaryRes->fetch_assoc() : null;
    $stmt->close();

    $summary = [
        'orders' => intval($summaryRow['orders'] ?? 0),
        'revenue' => floatval($summaryRow['revenue'] ?? 0),
        'cash' => floatval($summaryRow['cash_total'] ?? 0),
        'transfer' => floatval($summaryRow['transfer_total'] ?? 0),
        'card' => floatval($summaryRow['card_total'] ?? 0),
    ];

    // Daily breakdown
    $dailySql = "
        SELECT
            DATE(o.created_at) AS day,
            COUNT(*) AS orders,
            COALESCE(SUM(o.total_amount), 0) AS revenue,
            COALESCE(SUM(CASE WHEN o.payment_method = 'cash' THEN o.total_amount ELSE 0 END), 0) AS cash_total,
            COALESCE(SUM(CASE WHEN o.payment_method = 'transfer' THEN o.total_amount ELSE 0 END), 0) AS transfer_total,
            COALESCE(SUM(CASE WHEN o.payment_method = 'card' THEN o.total_amount ELSE 0 END), 0) AS card_total
        FROM orders o
        WHERE $where
        GROUP BY DATE(o.created_at)
        ORDER BY DATE(o.created_at) DESC
    ";
    $stmt = $conn->prepare($dailySql);
    $stmt->bind_param("ss", $startDt, $endDt);
    $stmt->execute();
    $dailyRes = $stmt->get_result();
    $daily = [];
    if ($dailyRes) {
        while ($r = $dailyRes->fetch_assoc()) {
            $daily[] = [
                'date' => $r['day'],
                'orders' => intval($r['orders']),
                'revenue' => floatval($r['revenue']),
                'cash' => floatval($r['cash_total']),
                'transfer' => floatval($r['transfer_total']),
                'card' => floatval($r['card_total']),
            ];
        }
    }
    $stmt->close();

    // Transactions (limit to prevent huge payload)
    $txSql = "
        SELECT
            o.order_number,
            t.table_number,
            o.total_amount,
            COALESCE(o.payment_method, '') AS payment_method,
            o.created_at
        FROM orders o
        JOIN tables t ON o.table_id = t.id
        WHERE $where
        ORDER BY o.created_at DESC
        LIMIT 500
    ";
    $stmt = $conn->prepare($txSql);
    $stmt->bind_param("ss", $startDt, $endDt);
    $stmt->execute();
    $txRes = $stmt->get_result();
    $transactions = [];
    if ($txRes) {
        while ($r = $txRes->fetch_assoc()) {
            $transactions[] = [
                'time' => $r['created_at'],
                'order_number' => $r['order_number'],
                'table_number' => $r['table_number'],
                'payment_method' => $r['payment_method'] !== '' ? $r['payment_method'] : null,
                'amount' => floatval($r['total_amount']),
            ];
        }
    }
    $stmt->close();

    $conn->commit();

    echo json_encode([
        'success' => true,
        'summary' => $summary,
        'daily' => $daily,
        'transactions' => $transactions
    ]);
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode([
        'success' => false,
        'message' => 'Error generating report: ' . $e->getMessage()
    ]);
}

closeDBConnection($conn);
?>

