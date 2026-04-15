# PowerShell脚本：创建Word文档
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Add()

# 设置文档标题
$selection = $word.Selection
$selection.Font.Name = "Microsoft YaHei"
$selection.Font.Size = 24
$selection.ParagraphFormat.Alignment = 1  # wdAlignParagraphCenter
$selection.TypeText("食品点餐系统应用介绍")
$selection.TypeParagraph()

# (a) 应用名称
$selection.Font.Size = 18
$selection.ParagraphFormat.Alignment = 0  # wdAlignParagraphLeft
$selection.TypeText("(a) 应用名称")
$selection.TypeParagraph()
$selection.Font.Size = 12
$selection.TypeText("食品点餐系统 (Food Ordering System)")
$selection.TypeParagraph()
$selection.TypeParagraph()

# (b) 应用目标
$selection.Font.Size = 18
$selection.TypeText("(b) 应用目标")
$selection.TypeParagraph()
$selection.Font.Size = 12
$selection.TypeText("本系统旨在为餐厅提供一个完整的数字化点餐解决方案，通过现代化的Web技术实现顾客自助点餐、收银台订单管理、厨房订单处理以及菜单管理的全流程数字化。系统的主要目标包括：")
$selection.TypeParagraph()

$objectives = @(
    "提升顾客用餐体验：顾客可以通过扫描二维码或输入桌号，在移动设备上浏览菜单、添加商品到购物车并下单，无需等待服务员。",
    "提高餐厅运营效率：通过实时订单同步，收银台和厨房可以即时接收和处理订单，减少沟通错误，加快服务速度。",
    "优化订单管理流程：系统自动跟踪订单状态（待处理、已确认、准备中、已就绪、已完成），实现订单全生命周期管理。",
    "简化菜单管理：收银台工作人员可以轻松添加、编辑、删除菜单分类和菜品，设置菜品可用性，灵活管理菜单内容。",
    "实现支付管理：支持多种支付方式（现金、转账、刷卡），自动计算订单总额，管理支付状态。"
)

foreach ($obj in $objectives) {
    $selection.Range.ListFormat.ApplyNumberDefault()
    $selection.TypeText($obj)
    $selection.TypeParagraph()
}

$selection.TypeParagraph()

# (c) 应用功能
$selection.Font.Size = 18
$selection.TypeText("(c) 应用功能")
$selection.TypeParagraph()
$selection.TypeParagraph()

# 1. 顾客端功能
$selection.Font.Size = 14
$selection.TypeText("1. 顾客端功能")
$selection.TypeParagraph()
$selection.Font.Size = 12
$customerFeatures = @(
    "桌号输入：顾客输入桌号（如T01）即可访问菜单",
    "菜单浏览：按分类浏览菜单（早餐、午餐/晚餐、茶点、全日餐、米饭、面条、西餐、配菜/开胃菜、单点、套餐、素食、调料/附加品、热饮、冷饮、鲜榨果汁、甜品等）",
    "购物车管理：添加商品到购物车，调整数量，查看购物车总价",
    "订单提交：提交订单后自动生成订单号",
    "订单状态查询：实时查看订单状态"
)
foreach ($feature in $customerFeatures) {
    $selection.Range.ListFormat.ApplyBulletDefault()
    $selection.TypeText($feature)
    $selection.TypeParagraph()
}
$selection.TypeParagraph()

# 2. 收银台功能
$selection.Font.Size = 14
$selection.TypeText("2. 收银台功能")
$selection.TypeParagraph()
$selection.Font.Size = 12
$counterFeatures = @(
    "实时订单接收：自动接收新订单，实时更新订单列表",
    "订单详情查看：查看订单的详细信息，包括桌号、订单号、订单项、数量、价格等",
    "订单状态管理：更新订单状态（待处理→已确认→准备中→已就绪→已完成）",
    "订单筛选：按订单状态、桌号等条件筛选订单",
    "支付处理：处理订单支付，支持现金、转账、刷卡三种支付方式，更新支付状态",
    "菜单管理：",
    "  • 分类管理：添加、编辑、删除菜单分类",
    "  • 菜品管理：添加、编辑、删除菜单项",
    "  • 价格管理：设置和更新菜品价格",
    "  • 可用性管理：设置菜品是否可用",
    "  • 图片上传：为菜品上传图片",
    "销售报表：查看销售数据和统计信息"
)
foreach ($feature in $counterFeatures) {
    $selection.Range.ListFormat.ApplyBulletDefault()
    $selection.TypeText($feature)
    $selection.TypeParagraph()
}
$selection.TypeParagraph()

# 3. 厨房端功能
$selection.Font.Size = 14
$selection.TypeText("3. 厨房端功能")
$selection.TypeParagraph()
$selection.Font.Size = 12
$kitchenFeatures = @(
    "实时订单显示：实时显示所有待处理的订单",
    "看板式管理：使用看板（Kanban）风格展示订单，便于厨房工作人员管理",
    "订单项状态跟踪：跟踪每个订单项的准备状态（待处理→准备中→已就绪）",
    "状态更新：更新单个订单项的状态，当所有订单项都就绪时，订单状态自动变为"已就绪"",
    "自动刷新：界面每3秒自动刷新，确保实时显示最新订单状态"
)
foreach ($feature in $kitchenFeatures) {
    $selection.Range.ListFormat.ApplyBulletDefault()
    $selection.TypeText($feature)
    $selection.TypeParagraph()
}
$selection.TypeParagraph()

# 4. 系统管理功能
$selection.Font.Size = 14
$selection.TypeText("4. 系统管理功能")
$selection.TypeParagraph()
$selection.Font.Size = 12
$systemFeatures = @(
    "桌台管理：管理餐厅桌台，跟踪桌台状态（可用、占用、已预订）",
    "订单号生成：自动生成唯一订单号（格式：ORD + 日期时间 + 随机数）",
    "数据同步：所有界面实时同步订单数据，确保数据一致性",
    "数据库管理：使用MySQL数据库存储所有数据，包括分类、菜单项、桌台、订单、订单项等"
)
foreach ($feature in $systemFeatures) {
    $selection.Range.ListFormat.ApplyBulletDefault()
    $selection.TypeText($feature)
    $selection.TypeParagraph()
}
$selection.TypeParagraph()

# 5. 技术特性
$selection.Font.Size = 14
$selection.TypeText("5. 技术特性")
$selection.TypeParagraph()
$selection.Font.Size = 12
$techFeatures = @(
    "响应式设计：支持各种设备（桌面、平板、手机）",
    "实时更新：所有界面自动刷新，实时显示最新数据",
    "RESTful API：提供标准化的API接口，便于系统扩展",
    "数据安全：使用参数化查询防止SQL注入，确保数据安全"
)
foreach ($feature in $techFeatures) {
    $selection.Range.ListFormat.ApplyBulletDefault()
    $selection.TypeText($feature)
    $selection.TypeParagraph()
}

# 保存文档
$filename = "Tan Yi Wei-food ordering system.docx"
$fullPath = Join-Path (Get-Location) $filename
$doc.SaveAs([ref]$fullPath, [ref]16)  # wdFormatDocumentDefault = 16
$doc.Close()
$word.Quit()

Write-Host "Word文档已成功创建：$fullPath"
