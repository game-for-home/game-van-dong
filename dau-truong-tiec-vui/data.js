// Kho dữ liệu của Đấu trường tiệc vui: sửa thoải mái, lưu lại rồi tải trang là có hiệu lực.
//
// DANH SÁCH LỚP KHÔNG NẰM Ở ĐÂY. Trang này công khai trên mạng nên họ tên các bé để ở file riêng,
// nạp một lần vào tivi/laptop (nút "NẠP DANH SÁCH LỚP 1A2") và chỉ lưu trong máy đó.
// Emoji chỉ dùng loại ra trước 2019 để tivi LG 2021 hiện được.
(function () {
  'use strict';
  function lines(s) { return s.trim().split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function table(s) { return lines(s).map(function (x) { return x.split('|').map(function (y) { return y.trim(); }); }); }

  var DATA = {
    BIRTHDAY_ID: 8,            // bạn số mấy là nhân vật chính sinh nhật (đổi được trong game)
    MAX_TILES: 40,
    SITE: 'https://game-for-home.github.io/game-van-dong/dau-truong-tiec-vui/',   // trang đang chạy, app tivi dùng
    SHEET: '',                 // link bảng Google Sheets dùng chung, để trống thì nối trong game
    MAX_PHONES: 12,
    AVATARS: ['🦄', '🐰', '🐯', '🐼', '🦊', '🐸', '🐵', '🦁', '🐨', '🐷', '🐙', '🦖', '🐧', '🐶', '🐱', '🐻', '🐮', '🐥', '🦋', '🐳', '🐬', '🦉', '🐝', '🐞', '🐢', '🦀', '🐹', '🦒'],
    EXTRA: ['Bạn Thỏ', 'Bạn Hổ', 'Bạn Gấu', 'Bạn Cáo', 'Bạn Ếch', 'Bạn Khỉ', 'Bạn Mèo', 'Bạn Cún']
  };

  // ------------------------------------------------------------ 1. Quà trong 28 chiếc cupcake
  DATA.GIFTS = {
    family: lines(`
      🍬 Bạn được nhận 2 chiếc kẹo!
      🐸 Nhảy như chú ếch 5 cái thật cao nhé!
      🎤 Hát một câu trong bài hát em thích nhất.
      🎁 Chúc mừng! Bạn được chọn 1 món quà nhỏ.
      🐵 Làm mặt khỉ thật buồn cười trong 5 giây.
      🤝 Đập tay với 3 bạn ngồi gần em nhất.
      ⭐ Bạn được thưởng 1 ngôi sao may mắn!
      🎂 Nhân vật chính sinh nhật! Cả nhà cùng hát và thổi nến nào!
      💃 Lắc mông theo nhạc trong 10 giây.
      🍭 Kẹo mút ngọt ngào dành cho bạn!
      🦆 Đi như chú vịt một vòng quanh ghế.
      🎈 Bạn được tặng 1 quả bóng bay.
      🗣️ Nói thật to: "Chúc mừng sinh nhật!"
      🧠 Đố bạn: 3 quả táo thêm 4 quả táo là mấy quả?
      🐯 Gầm như hổ thật oai phong!
      🍪 Bạn được mời 1 chiếc bánh quy.
      🤸 Đứng một chân trong 10 giây, không được ngã nhé!
      🎨 Kể tên 5 màu sắc thật nhanh.
      📸 Chụp chung 1 tấm ảnh với bạn chủ tiệc.
      🥤 Bạn được mời 1 cốc nước trái cây.
      🐘 Lấy tay làm vòi voi và chào mọi người.
      👏 Cả lớp vỗ tay khen bạn thật to nào!
      ✏️ Chúc mừng! Bạn được tặng 1 cây bút xinh.
      🙊 Nói tên mình ngược từ cuối lên đầu.
      🧸 Bạn được quyền chỉ định 1 bạn làm thử thách!
      🚀 Đếm ngược từ 10 về 0 rồi bật nhảy như tên lửa.
      🍓 Kể tên 3 loại quả màu đỏ.
      👑 Hôm nay bạn là vua trò chơi, được chọn trò tiếp theo!
    `),
    friends: lines(`
      🎤 Hát nguyên một điệp khúc, cả hội chấm điểm.
      📸 Chụp ảnh dìm cả nhóm bằng máy của bạn.
      🍻 Mời cả bàn nâng ly, ly gì cũng được.
      🎁 Bạn trúng thưởng! Chọn 1 món quà.
      💌 Khen người ngồi bên trái 3 câu thật lòng.
      😂 Kể một chuyện cười. Không ai cười thì kể tiếp.
      🕺 Nhảy tự do 20 giây, không nhạc.
      🎂 Nhân vật chính của bữa tiệc! Cả hội cùng hát mừng nào!
      🤫 Kể một bí mật nho nhỏ chưa ai biết.
      🍽️ Bạn được miễn rửa bát hôm nay!
      🎭 Bắt chước một người trong phòng, để mọi người đoán.
      📱 Đọc to tin nhắn gần nhất bạn gửi (được bỏ qua nếu riêng tư).
      💪 Hít đất hoặc đứng lên ngồi xuống 10 cái.
      🎲 Bạn được quyền ra lệnh cho 1 người bất kỳ.
      😐 Giữ mặt nghiêm 30 giây trong khi cả hội chọc cười.
      🍋 Ăn một lát chanh mà không nhăn mặt.
      🗣️ Nói liền 3 lần: "Nồi đồng nấu ốc, nồi đất nấu ếch".
      🥇 Bạn được 1 thẻ miễn phạt, dùng lúc nào cũng được.
      🤳 Gọi cho một người bạn vắng mặt và nói nhớ họ.
      🎬 Diễn lại một cảnh phim nổi tiếng.
      🍟 Bạn được gọi thêm 1 món.
      🐔 Gáy như gà trống lúc 5 giờ sáng.
      👯 Chọn một người chụp ảnh tạo dáng đôi.
      🙈 Bịt mắt đoán đồ vật người khác đưa.
      🎤 Rap một đoạn về món ăn trước mặt.
      🥳 Cả hội vỗ tay cho bạn 10 giây!
      🧦 Khoe đôi tất hoặc đôi dép của bạn.
      👑 Bạn là chủ trò, được chọn trò chơi tiếp theo!
    `)
  };

  // ------------------------------------------------------------ Tiệc cupcake theo dịp: đổi hình, quà và lời chúc
  DATA.OCCASIONS = [
    { id: 'birthday', icon: '🎂', name: 'Sinh nhật', title: 'Tiệc cupcake sinh nhật', item: 'cupcake', word: 'Bánh', banner: 'CHÚC MỪNG SINH NHẬT' },
    { id: 'tet', icon: '🧧', name: 'Tết', title: 'Hái lộc đầu năm', item: 'lixi', word: 'Bao lì xì', banner: 'CHÚC MỪNG NĂM MỚI', wish: 'An khang thịnh vượng, vạn sự như ý!', gifts: lines(`
      🧧 Lộc đầu năm! Bạn được nhận 1 bao lì xì.
      🙏 Chúc Tết ông bà, bố mẹ một câu thật hay.
      🎤 Hát một câu bài hát về Tết hoặc mùa xuân.
      🍬 Bạn được chọn 2 chiếc kẹo trong khay bánh kẹo.
      🦁 Múa lân một vòng quanh nhà nào!
      🐲 Kể tên 5 con giáp thật nhanh.
      🌸 Kể tên 2 loài hoa ngày Tết.
      👏 Cả nhà vỗ tay và nói to: Chúc mừng năm mới!
      🍉 Bạn được mời 1 miếng dưa hấu đỏ, may mắn cả năm.
      🎆 Bật nhảy và kêu "bùm bùm" như pháo hoa.
      💃 Tạo dáng chụp ảnh Tết với cả nhà.
      🥮 Kể tên 3 món ăn ngày Tết.
      ✨ Nói một điều bạn muốn làm được trong năm mới.
      🐟 Bơi như cá chép đưa ông Táo về trời.
      🍀 Quá may! Bạn được miễn thử thách.
      🤝 Bắt tay chúc sức khỏe 3 người trong phòng.
      🎁 Bạn được bốc 1 món quà đầu xuân.
      😄 Cười thật to để cả năm vui vẻ!
      🎨 Kể tên 3 thứ màu đỏ trong nhà.
      👑 Bạn được chọn trò chơi tiếp theo!`) },
    { id: 'trungthu', icon: '🏮', name: 'Trung thu', title: 'Phá cỗ trông trăng', item: 'lantern', word: 'Lồng đèn', banner: 'TRUNG THU VUI VẺ', wish: 'Rước đèn, phá cỗ, trông trăng thôi!', gifts: lines(`
      🥮 Bạn được mời 1 miếng bánh Trung thu.
      🏮 Đi rước đèn một vòng quanh phòng.
      🦁 Múa lân theo tiếng vỗ tay của mọi người.
      🎤 Hát một câu bài hát Trung thu em thích.
      🐰 Nhảy như thỏ ngọc 5 cái.
      🍬 Bạn được nhận 2 chiếc kẹo phá cỗ.
      🌙 Lấy tay tạo hình ông trăng tròn.
      🥁 Vỗ tay giả tiếng trống: tùng dinh dinh!
      🎭 Làm mặt nạ bằng hai bàn tay thật buồn cười.
      ⭐ Kể tên 3 hình của lồng đèn.
      🍇 Kể tên 4 loại quả trên mâm cỗ.
      🎁 Bạn được chọn 1 món quà nhỏ.
      💃 Múa như chị Hằng trong 10 giây.
      👏 Cả nhà vỗ tay khen bạn nào!
      🤗 Ôm một người bạn yêu quý nhất ở đây.
      🍀 May mắn! Bạn được miễn thử thách.
      📸 Chụp 1 tấm ảnh cùng lồng đèn.
      📖 Kể một điều em biết về chú Cuội.
      🍡 Bạn được mời thêm 1 món trong mâm cỗ.
      👑 Bạn được chọn trò chơi tiếp theo!`) },
    { id: 'noel', icon: '🎄', name: 'Giáng sinh', title: 'Quà Giáng sinh', item: 'gift', word: 'Hộp quà', banner: 'GIÁNG SINH AN LÀNH', wish: 'Merry Christmas!', gifts: lines(`
      🎁 Ho ho ho! Bạn được nhận 1 món quà.
      🎅 Cười "Ho! Ho! Ho!" như ông già Noel.
      🦌 Chạy như tuần lộc kéo xe một vòng.
      🎤 Hát một câu bài hát Giáng sinh.
      ⛄ Đứng im như người tuyết trong 10 giây.
      🍪 Bạn được mời 1 chiếc bánh quy.
      🌟 Giơ hai tay làm cây thông có ngôi sao trên đỉnh.
      🔔 Lắc lư và kêu "Jingle bells" 3 lần.
      ❄️ Giả vờ run cầm cập vì lạnh.
      🍬 Bạn được nhận 2 chiếc kẹo.
      💌 Nói một điều ước gửi ông già Noel.
      🧦 Khoe đôi tất của bạn với cả nhà.
      👋 Nói to: Merry Christmas!
      🤗 Ôm một người ở gần bạn nhất.
      🎨 Kể tên 3 thứ màu đỏ và 3 thứ màu xanh lá.
      🍀 May mắn! Bạn được miễn thử thách.
      📸 Chụp ảnh tạo dáng ông già Noel.
      ☃️ Lăn một quả cầu tuyết tưởng tượng thật to.
      🥛 Bạn được mời 1 cốc sữa hoặc ca cao nóng.
      👑 Bạn được chọn trò chơi tiếp theo!`) },
    { id: 'hoa', icon: '🌷', name: '8/3, 20/10, 20/11', title: 'Vườn hoa tri ân', item: 'flower', word: 'Bông hoa', banner: 'CẢM ƠN VÀ YÊU THƯƠNG', wish: 'Tặng bà, mẹ và cô giáo thật nhiều hoa!', gifts: lines(`
      🌹 Tặng một lời chúc thật hay cho mẹ, bà hoặc cô.
      🤗 Ôm mẹ, bà hoặc cô giáo thật chặt.
      🎤 Hát một câu bài hát về mẹ hoặc cô giáo.
      💌 Kể một việc em sẽ làm giúp mẹ tuần này.
      🍬 Bạn được nhận 2 chiếc kẹo.
      👏 Cả phòng vỗ tay cảm ơn bà, mẹ và cô nào!
      💃 Múa một điệu tặng mọi người.
      🌸 Kể tên 3 loài hoa.
      📸 Chụp ảnh cùng người bạn muốn cảm ơn.
      🎁 Bạn được chọn 1 món quà nhỏ.
      😘 Gửi nụ hôn gió đến cả phòng.
      🗣️ Nói to: Con yêu mẹ! Em yêu cô!
      🍰 Bạn được mời 1 miếng bánh.
      ✏️ Vẽ một bông hoa trong không khí.
      💪 Đấm lưng cho một người lớn trong 20 giây.
      🍀 May mắn! Bạn được miễn thử thách.
      👑 Khen người bên cạnh như khen nữ hoàng.
      🌻 Cười tươi như hoa hướng dương trong 10 giây.`) },
    { id: 'party', icon: '🎉', name: 'Liên hoan, cuối năm học', title: 'Tiệc cupcake liên hoan', item: 'cupcake', word: 'Bánh', banner: 'CHÚC CẢ NHÀ THẬT VUI', wish: 'Bạn mở trúng ô may mắn!' }
  ];
  // ------------------------------------------------------------ 2. Vòng quay thử thách: nhãn ngắn | nội dung | en (chỉ hiện khi bật Tiếng Anh) | câu đọc
  DATA.CHALLENGES = {
    family: table(`
      🐸 Ếch nhảy | Nhảy như ếch 5 cái thật cao!
      🎤 Ca sĩ | Hát một đoạn bài hát em thích.
      🎨 Colors | Nói tên 3 màu bằng tiếng Anh: red, blue, yellow... | en | red, blue, yellow
      🤸 Một chân | Đứng một chân trong 10 giây.
      🔢 Count | Đếm từ 1 đến 10 bằng tiếng Anh: one, two, three... | en | one, two, three, four, five, six, seven, eight, nine, ten
      🐵 Mặt hề | Làm mặt buồn cười nhất có thể!
      🐶 Animals | Kể 3 con vật bằng tiếng Anh: dog, cat, duck... | en | dog, cat, duck
      💃 Nhảy múa | Nhảy theo nhạc trong 15 giây.
      👃 Touch! | Làm theo lời: "Touch your nose, touch your ears!" | en | Touch your nose! Touch your ears!
      🍬 Nhận kẹo | Quá may! Bạn được nhận kẹo, không cần làm gì cả!
      👋 Hello | Giới thiệu bằng tiếng Anh: "Hello! My name is..." | en | Hello! My name is
      🦆 Vịt đi | Đi như vịt một vòng và kêu cạc cạc!
    `),
    friends: table(`
      🎤 Hát | Hát một điệp khúc bất kỳ, cả hội hát bè.
      🕺 Nhảy | Nhảy 20 giây theo bài do người khác chọn.
      🤫 Bí mật | Kể một bí mật vô hại chưa ai biết.
      📸 Dìm hàng | Chụp chung một tấm ảnh xấu nhất có thể.
      💌 Khen | Khen thật lòng 3 người trong phòng.
      🍀 Miễn phạt | Số đỏ! Bạn được miễn phạt lượt này.
      🎭 Diễn sâu | Khóc giả trong 15 giây.
      🗣️ Líu lưỡi | Nói 3 lần: "Lúa nếp là lúa nếp làng".
      👉 Chỉ định | Chọn một người làm thử thách do bạn nghĩ ra.
      🐔 Con vật | Bắt chước 3 con vật liên tiếp, để cả hội đoán.
      😐 Cấm cười | Giữ mặt nghiêm 30 giây.
      🥂 Nâng ly | Mời cả hội nâng ly và nói một câu chúc.
    `)
  };

  // ------------------------------------------------------------ 4. Từ vựng tiếng Anh: emoji | từ | nghĩa
  DATA.VOCAB = {
    animals: table(`
      🐱 | cat | con mèo
      🐶 | dog | con chó
      🐟 | fish | con cá
      🦆 | duck | con vịt
      🐘 | elephant | con voi
      🐯 | tiger | con hổ
      🦁 | lion | sư tử
      🐵 | monkey | con khỉ
      🐰 | rabbit | con thỏ
      🐻 | bear | con gấu
      🐷 | pig | con lợn
      🐮 | cow | con bò
      🐴 | horse | con ngựa
      🐸 | frog | con ếch
      🐝 | bee | con ong
      🦋 | butterfly | con bướm
      🐢 | turtle | con rùa
      🐍 | snake | con rắn
      🐼 | panda | gấu trúc
      🐧 | penguin | chim cánh cụt
      🐔 | chicken | con gà
      🐑 | sheep | con cừu
      🐭 | mouse | con chuột
      🐜 | ant | con kiến
      🦒 | giraffe | hươu cao cổ
      🦓 | zebra | ngựa vằn
    `),
    food: table(`
      🍎 | apple | quả táo
      🍌 | banana | quả chuối
      🍇 | grapes | quả nho
      🍓 | strawberry | dâu tây
      🍉 | watermelon | dưa hấu
      🥕 | carrot | cà rốt
      🍅 | tomato | cà chua
      🌽 | corn | bắp ngô
      🥚 | egg | quả trứng
      🍞 | bread | bánh mì
      🍚 | rice | cơm
      🥛 | milk | sữa
      🍰 | cake | bánh kem
      🍪 | cookie | bánh quy
      🍦 | ice cream | kem
      🍕 | pizza | bánh pizza
      🍋 | lemon | quả chanh
      🍑 | peach | quả đào
      🍍 | pineapple | quả dứa
      🍬 | candy | kẹo
    `),
    things: table(`
      🚗 | car | ô tô
      🚌 | bus | xe buýt
      🚲 | bike | xe đạp
      ✈️ | plane | máy bay
      🚂 | train | tàu hỏa
      🚢 | ship | tàu thủy
      🚀 | rocket | tên lửa
      ⚽ | ball | quả bóng
      📖 | book | quyển sách
      ✏️ | pencil | bút chì
      🎒 | bag | cặp sách
      👒 | hat | cái mũ
      👗 | dress | váy
      🧦 | socks | đôi tất
      🔑 | key | chìa khóa
      ☂️ | umbrella | cái ô
      ⏰ | clock | đồng hồ
      🎁 | gift | món quà
      🎈 | balloon | bóng bay
      🏠 | house | ngôi nhà
      🚪 | door | cửa ra vào
      🛏️ | bed | cái giường
    `),
    nature: table(`
      ☀️ | sun | mặt trời
      🌙 | moon | mặt trăng
      ⭐ | star | ngôi sao
      🌧️ | rain | mưa
      🌈 | rainbow | cầu vồng
      🌳 | tree | cái cây
      🌸 | flower | bông hoa
      ❄️ | snow | tuyết
      🔥 | fire | lửa
      🌊 | wave | con sóng
      ☁️ | cloud | đám mây
    `),
    body: table(`
      👁️ | eye | mắt
      👂 | ear | tai
      👃 | nose | mũi
      👄 | mouth | miệng
      ✋ | hand | bàn tay
      🦷 | tooth | cái răng
      👶 | baby | em bé
      👑 | crown | vương miện
      👸 | princess | công chúa
      🤴 | prince | hoàng tử
    `)
  };

  // Câu hỏi: đáp án ĐÚNG luôn viết đầu tiên, game tự trộn. Câu hỏi | đúng | sai | sai | sai
  DATA.QUIZ = {
    kids: table(`
      Con gì kêu "gâu gâu"? | Con chó | Con mèo | Con vịt | Con bò
      Con gì có cái vòi rất dài? | Con voi | Con thỏ | Con hổ | Con lợn
      Một tuần có mấy ngày? | 7 | 5 | 6 | 8
      Quả gì vỏ xanh, ruột đỏ, nhiều hạt đen? | Dưa hấu | Quả chuối | Quả cam | Quả nho
      Con vật nào đẻ trứng? | Con gà | Con mèo | Con bò | Con thỏ
      Mặt trời mọc vào lúc nào? | Buổi sáng | Buổi trưa | Buổi tối | Nửa đêm
      Đèn giao thông màu gì thì phải dừng lại? | Màu đỏ | Màu xanh | Màu tím | Màu hồng
      Con gì có mai cứng trên lưng và đi rất chậm? | Con rùa | Con thỏ | Con khỉ | Con ngựa
      Trộn màu xanh dương với màu vàng được màu gì? | Xanh lá | Màu cam | Màu tím | Màu đen
      Con ong làm ra thứ gì? | Mật ong | Sữa | Trứng | Tơ
      Mùa nào nóng nhất trong năm? | Mùa hè | Mùa đông | Mùa thu | Mùa xuân
      Bàn tay em có mấy ngón? | 5 | 4 | 6 | 10
      Con vật nào sống dưới nước? | Con cá | Con gà | Con mèo | Con dê
      Đánh răng để làm gì? | Cho răng sạch | Cho tóc dài | Cho mắt sáng | Cho tay khỏe
      Cây xanh cần gì để lớn? | Nước và ánh sáng | Kẹo | Sữa chua | Nước ngọt
      Chú cuội ngồi ở đâu trong truyện cổ tích? | Gốc cây đa | Mái nhà | Gốc cây khế | Bờ giếng
      Tết Trung Thu trẻ em thường rước gì? | Rước đèn | Rước xe | Rước ghế | Rước sách
      Ai khám bệnh cho mọi người? | Bác sĩ | Phi công | Ca sĩ | Đầu bếp
      Ai lái máy bay? | Phi công | Thợ xây | Cô giáo | Nông dân
      Xe nào chở người bệnh đến bệnh viện? | Xe cứu thương | Xe tải | Xe đạp | Xe buýt
      Con vật nào bay được? | Con chim | Con voi | Con lợn | Con chó
      Nước đóng băng thành gì? | Nước đá | Sữa | Cát | Muối
      Con gì dệt mạng để bắt mồi? | Con nhện | Con kiến | Con ong | Con ốc
      Hình nào có 3 cạnh? | Tam giác | Hình vuông | Hình tròn | Chữ nhật
      Hình nào lăn được dễ nhất? | Hình tròn | Hình vuông | Tam giác | Chữ nhật
      Trước khi ăn em cần làm gì? | Rửa tay | Đi ngủ | Đá bóng | Hát to
      Con vật nào được gọi là chúa sơn lâm? | Con hổ | Con thỏ | Con chuột | Con dê
      Khi đi xe máy em phải đội gì? | Mũ bảo hiểm | Mũ len | Khăn quàng | Vương miện
      Một năm có mấy tháng? | 12 | 10 | 7 | 30
      Cầu vồng thường xuất hiện khi nào? | Sau cơn mưa | Nửa đêm | Khi có tuyết | Khi mất điện
      Con gì gáy "ò ó o"? | Gà trống | Con vịt | Con bò | Con ếch
      Món nào làm từ gạo nếp, gói lá dong? | Bánh chưng | Bánh mì | Pizza | Kem
      Ông già Noel cưỡi xe do con gì kéo? | Tuần lộc | Con ngựa | Con chó | Con bò
      Thủ đô của Việt Nam là gì? | Hà Nội | Đà Nẵng | Huế | Cần Thơ
      Quốc kỳ Việt Nam có ngôi sao màu gì? | Màu vàng | Màu trắng | Màu xanh | Màu đen
    `),
    viet: table(`
      Chữ nào còn thiếu: con m...o 🐱 | è | ê | a | o
      Chữ nào còn thiếu: con g... 🐔 | à | ô | ê | i
      Chữ nào còn thiếu: quả t...o 🍎 | á | ê | ô | ư
      Chữ nào còn thiếu: ...à ngoại 👵 | b | c | m | t
      Chữ nào còn thiếu: ngôi ...ao ⭐ | s | x | ch | tr
      Từ nào viết đúng? | con gà | con ghà | kon gà | kon ghà
      Từ nào viết đúng? | nghỉ hè | ngỉ hè | nghĩ hè | ngĩ hè
      Từ nào viết đúng? | cái kéo | cái céo | kái kéo | cái ceo
      Từ nào viết đúng? | ghế gỗ | gế gỗ | ghế ghỗ | gế ghỗ
      Từ nào viết đúng? | quả cam | quả kam | cuả cam | qả cam
      "Cao" trái nghĩa với từ nào? | thấp | to | dài | nặng
      "Nhanh" trái nghĩa với từ nào? | chậm | mạnh | vui | cao
      "Ngày" trái nghĩa với từ nào? | đêm | sáng | trưa | nắng
      "Vui" trái nghĩa với từ nào? | buồn | cười | hay | đẹp
      "Nóng" trái nghĩa với từ nào? | lạnh | ấm | nắng | khô
      Tiếng nào vần với "hoa"? | xòa | hồng | cây | lá
      Tiếng nào vần với "mèo"? | kẹo | mưa | chó | cá
      Tiếng nào có dấu hỏi? | thỏ | mèo | cá | chị
      Tiếng nào có dấu nặng? | vịt | gà | bé | cỏ
      Tiếng nào có dấu ngã? | mũ | cá | bò | tổ
      Bé ... bài. Chọn từ đúng: | học | uống | ngủ | bơi
      Mẹ ... cơm. Chọn từ đúng: | nấu | hát | mặc | vẽ
      Có công mài sắt, có ngày nên ... | kim | sắt | vàng | cơm
      Ăn quả nhớ kẻ trồng ... | cây | hoa | rau | cỏ
    `),
    friends: table(`
      Đỉnh núi cao nhất Việt Nam là? | Fansipan | Bà Đen | Lang Biang | Ba Vì
      Vịnh Hạ Long thuộc tỉnh nào? | Quảng Ninh | Hải Phòng | Thanh Hóa | Nghệ An
      Hành tinh nào gần Mặt Trời nhất? | Sao Thủy | Sao Kim | Trái Đất | Sao Hỏa
      Thủ đô của Úc là thành phố nào? | Canberra | Sydney | Melbourne | Perth
      Tác giả Truyện Kiều là ai? | Nguyễn Du | Nguyễn Trãi | Hồ Xuân Hương | Nam Cao
      Kim loại nào ở thể lỏng tại nhiệt độ phòng? | Thủy ngân | Sắt | Nhôm | Chì
      Đất nước nào có diện tích lớn nhất thế giới? | Nga | Canada | Trung Quốc | Mỹ
      Đại dương nào lớn nhất? | Thái Bình Dương | Đại Tây Dương | Ấn Độ Dương | Bắc Băng Dương
      Một trận bóng đá có mấy cầu thủ mỗi đội trên sân? | 11 | 10 | 9 | 12
      Bức tranh Mona Lisa do ai vẽ? | Leonardo da Vinci | Van Gogh | Picasso | Monet
      Thủ đô của Thổ Nhĩ Kỳ là? | Ankara | Istanbul | Izmir | Antalya
      Cơ quan nào trong cơ thể bơm máu? | Tim | Gan | Phổi | Thận
      Vua nào dời đô về Thăng Long năm 1010? | Lý Thái Tổ | Lê Lợi | Trần Nhân Tông | Quang Trung
      Kỳ quan nào nằm ở Ai Cập? | Kim tự tháp Giza | Đấu trường La Mã | Taj Mahal | Machu Picchu
      Loài động vật nào lớn nhất hành tinh? | Cá voi xanh | Voi châu Phi | Cá mập trắng | Hươu cao cổ
      Ký hiệu hóa học của vàng là gì? | Au | Ag | Fe | Va
      Tiền tệ của Nhật Bản là gì? | Yên | Won | Nhân dân tệ | Baht
      Sushi là món ăn của nước nào? | Nhật Bản | Hàn Quốc | Thái Lan | Trung Quốc
      Đơn vị nhỏ nhất để đo dữ liệu máy tính là? | Bit | Byte | Kilobyte | Pixel
      Thành phố nào được gọi là "ngàn hoa"? | Đà Lạt | Đà Nẵng | Huế | Nha Trang
      Phở cuốn nổi tiếng ở khu nào của Hà Nội? | Ngũ Xã | Hàng Mã | Cầu Giấy | Hàng Đào
      Con vật nào có 3 trái tim? | Bạch tuộc | Cá heo | Rùa | Cá sấu
      Tháp Eiffel nằm ở thành phố nào? | Paris | London | Rome | Berlin
      Ai là người đầu tiên đặt chân lên Mặt Trăng? | Neil Armstrong | Yuri Gagarin | Buzz Aldrin | Phạm Tuân
      Người Việt Nam đầu tiên bay vào vũ trụ là ai? | Phạm Tuân | Trần Đại Nghĩa | Tôn Thất Tùng | Lê Bá Khánh Trình
      World Cup diễn ra mấy năm một lần? | 4 | 2 | 3 | 5
      Đội nào vô địch World Cup 2022? | Argentina | Pháp | Brazil | Croatia
      Quốc gia nào có hình chiếc ủng? | Ý | Hy Lạp | Tây Ban Nha | Bồ Đào Nha
      "Mì Quảng" là đặc sản của vùng nào? | Quảng Nam | Quảng Ninh | Quảng Bình | Quảng Trị
      Số nguyên tố nhỏ nhất là số nào? | 2 | 1 | 3 | 0
      Chất khí nào nhiều nhất trong không khí? | Nitơ | Oxy | CO₂ | Hydro
      Ai là tác giả của "Số đỏ"? | Vũ Trọng Phụng | Nam Cao | Ngô Tất Tố | Thạch Lam
      Trong bài Tây 52 lá có mấy quân Át? | 4 | 2 | 8 | 1
      Đàn piano tiêu chuẩn có bao nhiêu phím? | 88 | 76 | 96 | 64
      Sa mạc cát nóng lớn nhất thế giới là? | Sahara | Gobi | Kalahari | Atacama
      Loại quả nào được gọi là "vua của các loại trái cây"? | Sầu riêng | Xoài | Măng cụt | Mít
      Bà Triệu có câu nói nổi tiếng muốn cưỡi gì? | Cơn gió mạnh | Con hổ dữ | Con thuyền lớn | Đám mây
      Nồi đồng nấu ốc, nồi đất nấu gì? | Ếch | Cá | Cua | Lươn
      Có bao nhiêu múi giờ chính ở Việt Nam? | 1 | 2 | 3 | 4
      Cầu Rồng phun lửa ở thành phố nào? | Đà Nẵng | Cần Thơ | Hải Phòng | Huế
    `)
  };
  // ------------------------------------------------------------ 5. Thẻ bài
  DATA.CARDS = {
    move: lines(`
      🐸 Nhảy ếch 5 cái
      🐓 Đứng một chân đếm đến 10
      🐧 Đi như chim cánh cụt quanh phòng
      🙆 Vươn vai cao nhất có thể 5 lần
      🏃 Chạy tại chỗ thật nhanh trong 10 giây
      🐻 Đi như chú gấu bằng cả tay và chân
      🕺 Nhảy điệu vui nhất của em
      🤸 Xoay 3 vòng rồi đứng im không ngã
      👏 Vỗ tay trên đầu 10 cái
      🦀 Đi ngang như cua 5 bước
      🚀 Ngồi xổm, đếm 3-2-1 rồi phóng lên như tên lửa
      🐰 Nhảy như thỏ đến chỗ bố mẹ rồi quay về
      🦅 Dang tay bay như đại bàng một vòng
      🎈 Thổi một quả bóng tưởng tượng thật to
      🧘 Ngồi im như tượng trong 15 giây
      🐘 Làm vòi voi rồi xoay 2 vòng
    `),
    fun: lines(`
      🤪 Làm mặt xấu cho cả nhà cùng cười
      🎤 Hát một câu bài hát em thích
      🤗 Ôm một người em yêu quý nhất ở đây
      🐮 Kêu tiếng của 3 con vật khác nhau
      👑 Khen bạn bên cạnh một câu thật hay
      🗣️ Nói "bánh cuốn" thật nhanh 5 lần
      🙈 Kể một điều em làm giỏi nhất
      🍭 Bạn được nhận một chiếc kẹo
      🤐 Không cười trong 15 giây khi mọi người trêu
      🎭 Làm mặt vui, buồn, giận, ngạc nhiên
      🧙 Nếu có đũa thần, em sẽ biến ra gì?
      🎁 Được quyền chọn người rút thẻ tiếp theo
      🤖 Nói chuyện như người máy trong 10 giây
      📢 Giới thiệu tên em như ngôi sao trên sân khấu
    `),
    // hiện trên thẻ | câu đọc tiếng Anh
    english: table(`
      👃 Touch your nose! (Chạm vào mũi) | Touch your nose!
      👂 Touch your ears! (Chạm vào tai) | Touch your ears!
      🐰 Jump three times! (Nhảy 3 cái) | Jump three times!
      🔄 Turn around! (Quay một vòng) | Turn around!
      👏 Clap your hands! (Vỗ tay) | Clap your hands!
      🐱 Say "meow" like a cat! (Kêu như mèo) | Say meow like a cat!
      🔴 Find something red! (Tìm đồ màu đỏ) | Find something red!
      🔵 Find something blue! (Tìm đồ màu xanh) | Find something blue!
      ✋ Give me five! (Đập tay nào) | Give me five!
      💃 Dance, dance, dance! (Nhảy múa) | Dance, dance, dance!
      🔢 Count from one to ten! (Đếm 1 đến 10) | Count from one to ten!
      🦁 Roar like a lion! (Gầm như sư tử) | Roar like a lion!
      😴 Go to sleep! (Giả vờ ngủ) | Go to sleep! Good night!
      👋 Say: Hello, I am six! (Giới thiệu tuổi) | Hello! I am six!
    `),
    truth: lines(`
      🤭 Lần gần nhất bạn nói dối là chuyện gì?
      💘 Bạn từng thích thầm ai trong nhóm bạn học cũ chưa?
      😳 Khoảnh khắc quê độ nhất của bạn là gì?
      📱 Ứng dụng nào ngốn thời gian của bạn nhất?
      💸 Món đồ vô dụng đắt nhất bạn từng mua là gì?
      🍜 Bạn từng làm hỏng món ăn nào nặng nhất?
      🕵️ Bạn từng tìm tên người yêu cũ trên mạng chưa?
      🎂 Món quà tệ nhất bạn từng nhận là gì?
      😴 Bạn từng ngủ gật ở đâu kỳ lạ nhất?
      🎵 Bài hát bạn thích nhưng ngại thừa nhận?
      🙊 Biệt danh hồi nhỏ của bạn là gì, vì sao?
      🧳 Nếu nghỉ việc ngày mai, bạn sẽ đi đâu?
      👀 Ấn tượng đầu tiên của bạn về người bên phải?
      🏆 Điều bạn tự hào nhất trong năm nay?
      😱 Bạn sợ thứ gì mà người khác thấy buồn cười?
      📞 Ai là người bạn gọi đầu tiên khi có chuyện vui?
      🤥 Lý do bịa đỉnh nhất để trốn một cuộc hẹn?
      🧦 Thói quen ở nhà mà bạn không muốn ai biết?
    `),
    dare: lines(`
      🕺 Nhảy theo bài do cả hội chọn trong 20 giây
      📸 Cho cả nhóm chọn ảnh dìm của bạn làm hình nền 1 giờ
      🎤 Hát một bài thiếu nhi bằng giọng opera
      🐔 Đi như gà quanh bàn một vòng
      📢 Nói bằng giọng phát thanh viên đến lượt sau
      💪 Plank 30 giây hoặc squat 15 cái
      🤳 Quay một video ngắn quảng cáo cái cốc trước mặt
      🍋 Ăn một món chua mà mặt vẫn tươi cười
      👀 Nhìn vào mắt người đối diện 30 giây không cười
      📞 Gọi cho một người bạn và hát một câu chúc
      👕 Đổi một phụ kiện với người bên trái đến hết trò
      🎭 Diễn cảnh cầu hôn với một chiếc ghế
      🖐️ Viết tên mình bằng tay không thuận
      🤖 Trả lời mọi câu hỏi như người máy trong 2 phút
      💃 Đi catwalk từ cửa vào giữa phòng
      🗣️ Kể chuyện cười, ai không cười thì cùng bị phạt
      🎶 Tạo nhịp bằng miệng 15 giây cho người bên cạnh rap
      🙇 Khen chủ nhà bằng một bài thơ 4 câu
    `)
  };

  // ------------------------------------------------------------ 6. Nối từ và chủ đề kể nhanh
  DATA.CHAIN = lines(`
    học sinh
    hoa hồng
    bạn bè
    con đường
    quả bóng
    bánh kẹo
    mặt trời
    ngôi nhà
    cây cối
    sách vở
    vui vẻ
    sinh nhật
    yêu thương
    gia đình
    xe đạp
    màu sắc
    trường học
    trò chơi
    nước mưa
    biển cả
    thành phố
    ánh sáng
    âm nhạc
    bầu trời
    hạt cát
    chim chóc
    cơm nước
    thời tiết
    đồng hồ
    cửa sổ
    tình cảm
    công viên
    áo quần
    núi rừng
    cá vàng
    bữa tiệc
    tiếng hát
    mùa xuân
    ngày mai
    thần tiên
  `);
  // nội dung | en nếu là tiếng Anh
  DATA.TOPICS = {
    family: table(`
      🐾 Kể tên một con vật
      🍎 Kể tên một loại quả
      🎨 Kể tên một màu sắc
      🍜 Kể tên một món ăn
      🏠 Kể tên một đồ vật trong nhà
      🚗 Kể tên một phương tiện giao thông
      🎒 Kể tên một đồ dùng học tập
      👨‍👩‍👧 Kể tên một người trong gia đình (bà, bố, chị...)
      🌸 Kể tên một loài hoa
      🅱️ Kể một từ bắt đầu bằng chữ B
      🐶 Say an animal! (Một con vật bằng tiếng Anh) | en
      🌈 Say a color! (Một màu bằng tiếng Anh) | en
      🔢 Say a number! (Một số bằng tiếng Anh) | en
      🍌 Say a food! (Một món ăn bằng tiếng Anh) | en
    `),
    friends: table(`
      🎬 Kể tên một bộ phim
      🎤 Kể tên một ca sĩ Việt Nam
      🗺️ Kể tên một tỉnh thành Việt Nam
      🌍 Kể tên một quốc gia
      🍜 Kể tên một đặc sản vùng miền
      ⚽ Kể tên một cầu thủ bóng đá
      📱 Kể tên một ứng dụng điện thoại
      🎵 Kể tên một bài hát có chữ "yêu"
      🐟 Kể tên một loài vật sống dưới nước
      🧴 Kể tên một thương hiệu nổi tiếng
      📜 Đọc một câu thành ngữ, tục ngữ
      💼 Kể tên một nghề nghiệp
    `)
  };

  // ------------------------------------------------------------ 7. Vua Tiếng Việt: đáp án | gợi ý
  DATA.SCRAMBLE = {
    family: table(`
      con mèo | 🐱 Kêu meo meo
      con voi | 🐘 Có cái vòi dài
      quả táo | 🍎 Màu đỏ, giòn ngọt
      bông hoa | 🌸 Nở thơm trong vườn
      ngôi sao | ⭐ Lấp lánh ban đêm
      mặt trời | ☀️ Chiếu sáng ban ngày
      con thỏ | 🐰 Tai dài, thích cà rốt
      bánh kem | 🎂 Có trong tiệc sinh nhật
      bóng bay | 🎈 Bay lơ lửng nhiều màu
      cô giáo | 👩‍🏫 Dạy em học bài
      xe đạp | 🚲 Có hai bánh, hai bàn đạp
      máy bay | ✈️ Bay trên bầu trời
      cầu vồng | 🌈 Bảy sắc sau cơn mưa
      con cá | 🐟 Bơi dưới nước
      quả chuối | 🍌 Khỉ rất thích ăn
      gia đình | 👨‍👩‍👧 Có bố, mẹ và em
      bạn bè | 🤝 Cùng chơi, cùng học
      con ong | 🐝 Làm ra mật ngọt
      quyển sách | 📖 Mở ra để đọc
      món quà | 🎁 Gói trong hộp thắt nơ
      công chúa | 👸 Đội vương miện
      khủng long | 🦖 Sống từ rất lâu về trước
      kem que | 🍦 Lạnh và ngọt
      chim cánh cụt | 🐧 Sống ở nơi băng giá
      cà rốt | 🥕 Củ màu cam
      ngôi nhà | 🏠 Nơi cả gia đình ở
      sinh nhật | 🎉 Mỗi năm có một ngày
      trường học | 🏫 Nơi em gặp thầy cô
    `),
    friends: table(`
      thanh xuân | Tuổi trẻ đẹp nhất
      hạnh phúc | Điều ai cũng tìm kiếm
      kỷ niệm | Giữ lại trong ký ức
      phiêu lưu | Đi tìm điều mới lạ
      hoàng hôn | Lúc mặt trời lặn
      tri kỷ | Người bạn hiểu mình nhất
      cà phê sữa đá | Thức uống quốc dân
      bánh tráng trộn | Món ăn vặt đường phố
      áo dài | Trang phục truyền thống
      nhiệt huyết | Lòng hăng hái cháy bỏng
      khoảnh khắc | Một thời điểm rất ngắn
      bất ngờ | Không hề báo trước
      ngẫu hứng | Làm theo cảm xúc nhất thời
      mộng mơ | Tâm hồn bay bổng
      chân thành | Thật lòng thật dạ
      lung linh | Ánh sáng lay động đẹp mắt
      tắc đường | Ác mộng giờ tan tầm
      deadline | Từ tiếng Anh làm ai cũng sợ
      thịnh vượng | Lời chúc làm ăn phát đạt
      khuya khoắt | Đêm đã rất muộn
      đồng nghiệp | Người cùng nơi làm việc
      nước mắm | Linh hồn bữa cơm Việt
      trăng mật | Chuyến đi sau đám cưới
      ngượng ngùng | Đỏ mặt, bẽn lẽn
      huyền thoại | Câu chuyện được lưu truyền
      quyến luyến | Không nỡ rời xa
    `)
  };
  // emoji | đáp án | gợi ý
  DATA.REBUS = {
    family: table(`
      🐟🐷 | cá heo | Con vật thông minh ở biển
      🐟🐴 | cá ngựa | Con vật nhỏ dưới biển
      🐟🥇 | cá vàng | Bơi trong bể kính
      🚗🔥 | xe lửa | Chạy trên đường ray
      🍆🍋 | cà chua | Quả đỏ để nấu canh
      🌽🥬 | bắp cải | Rau cuộn tròn nhiều lớp
      🐄🥛 | bò sữa | Con vật cho ta sữa
      🐻🎋 | gấu trúc | Lông trắng đen
      ⭐🌊 | sao biển | Có 5 cánh, ở bãi biển
      🍉🐭 | dưa chuột | Quả xanh, dài, mát
      🥚🐔 | trứng gà | Luộc hoặc rán đều ngon
      🗻🔥 | núi lửa | Phun ra dung nham
      🐝👑 | ong chúa | To nhất trong tổ
      🐜👑 | kiến chúa | Mẹ của cả đàn kiến
      🐔👶 | gà con | Kêu chiếp chiếp
      👕🌧️ | áo mưa | Mặc khi trời mưa
      🐭👜 | chuột túi | Sống ở nước Úc, nhảy rất xa
      🦁🌊 | sư tử biển | Thích chơi bóng ở rạp xiếc
      🐷🌍 | lợn đất | Để bỏ tiền tiết kiệm
      💧👁️ | nước mắt | Rơi khi em khóc
      🥛🍋 | sữa chua | Món ăn mát, tốt cho bụng
      🍲🍋 | canh chua | Nấu với cá rất ngon
      🍯🐝 | mật ong | Vàng óng và ngọt
      💡😴 | đèn ngủ | Bật lên lúc đi ngủ
      🏠🌳 | nhà cây | Ngôi nhà ở trên cao
      👑🦁 | vua sư tử | Phim hoạt hình có Simba
      🌸👂 | hoa tai | Đồ trang sức
      👂🐰 | tai thỏ | Hai cái dài dài
      🦶🐔 | chân gà | Món nhiều người thích gặm
      ⚽💡 | bóng đèn | Phát ra ánh sáng
      🍬☁️ | kẹo bông | Mềm, xốp, tan trong miệng
      🍰🍌 | bánh chuối | Bánh làm từ quả màu vàng
      🌸🥛 | hoa sữa | Nở thơm nồng vào mùa thu
      👁️🐟 | mắt cá | Ở gần bàn chân
    `),
    friends: table(`
      🎸👂🐃 | đàn gảy tai trâu | Nói mà người nghe chẳng hiểu
      💧👁️🐊 | nước mắt cá sấu | Khóc giả vờ
      🐭⬇️🍚 | chuột sa chĩnh gạo | Gặp may mắn bất ngờ
      🐸👀🕳️ | ếch ngồi đáy giếng | Hiểu biết hạn hẹp
      🐱👏🐱 | mèo khen mèo dài đuôi | Tự khen mình
      🐐🥩🐶 | treo đầu dê bán thịt chó | Quảng cáo một đằng, bán một nẻo
      🐘➡️🐭 | đầu voi đuôi chuột | Khởi đầu to tát, kết thúc sơ sài
      🐍🐔🏠 | cõng rắn cắn gà nhà | Đưa kẻ xấu về hại người mình
      🐓🐣 | gà trống nuôi con | Bố một mình chăm con
      🐔💬🦆 | ông nói gà bà nói vịt | Hai người không hiểu ý nhau
      🔍📌🌊 | mò kim đáy bể | Việc gần như không thể
      🐘⬇️🐶 | lên voi xuống chó | Cuộc đời thăng trầm
      🐋🍽️🐟 | cá lớn nuốt cá bé | Kẻ mạnh lấn kẻ yếu
      🐶👎🐱 | chó chê mèo lắm lông | Chê người mà quên mình
      🐉🏠🦐 | rồng đến nhà tôm | Khách quý tới chơi
      🔥🏠🐭 | cháy nhà ra mặt chuột | Có chuyện mới lộ bản chất
      🐯➡️🌳 | thả hổ về rừng | Tạo cơ hội cho kẻ nguy hiểm
      💧🍃🍠 | nước đổ lá khoai | Nói mà không ai nghe
      💧🦆 | nước đổ đầu vịt | Dạy mãi không vào
      🚚🌲 | chở củi về rừng | Làm việc thừa thãi
      🐛🍲😞 | con sâu làm rầu nồi canh | Một người làm hỏng việc chung
      🥚🧠🦆 | trứng khôn hơn vịt | Con cháu dạy khôn người lớn
      🏃⚡ | nhanh như chớp | Tốc độ cực cao
      🏃🐢 | chậm như rùa | Từ từ thôi
      💪🐘 | khỏe như voi | Sức lực dồi dào
      ⛰️👀🏔️ | đứng núi này trông núi nọ | Không hài lòng với điều đang có
      🐟🤔🍲 | kén cá chọn canh | Quá kén chọn
      🐦⬇️🐟 | chim sa cá lặn | Sắc đẹp tuyệt trần
      🧗🤕 | trèo cao ngã đau | Tham vọng quá sức
      🏇👀🌸 | cưỡi ngựa xem hoa | Làm qua loa, không kỹ
      ⛵💨 | thuận buồm xuôi gió | Lời chúc lên đường
      👴🦷 | đầu bạc răng long | Lời chúc vợ chồng
      💓🦵 | tim đập chân run | Hồi hộp, sợ hãi
      🍊💅 | vỏ quýt dày có móng tay nhọn | Kẻ giỏi có người giỏi hơn
    `)
  };
  // ------------------------------------------------------------ Bổ sung cho gấp đôi kho câu
  function more(o, k, t) { o[k] = o[k].concat(table(t)); }
  more(DATA.QUIZ, 'kids', `
      Con gì có cổ dài nhất? | Hươu cao cổ | Con ngựa | Con lạc đà | Con dê
      Con gì kêu "meo meo"? | Con mèo | Con chó | Con dê | Con gà
      Con gì nhả tơ làm kén? | Con tằm | Con ruồi | Con ốc | Con ếch
      Nòng nọc lớn lên thành con gì? | Con ếch | Con cá | Con rắn | Con tôm
      Con sâu lớn lên có thể thành con gì? | Con bướm | Con chim | Con gà | Con dơi
      Con cua có mấy cái càng? | 2 | 4 | 6 | 8
      Con nhện có mấy chân? | 8 | 6 | 4 | 10
      Con mèo có mấy chân? | 4 | 2 | 6 | 8
      Hình vuông có mấy cạnh? | 4 | 3 | 5 | 6
      Số nào đứng ngay sau số 9? | 10 | 8 | 11 | 7
      Hôm nay là thứ Hai, ngày mai là thứ mấy? | Thứ Ba | Thứ Tư | Chủ nhật | Thứ Sáu
      Sữa bò có màu gì? | Trắng | Vàng | Đỏ | Xanh
      Trộn màu đỏ với màu vàng được màu gì? | Màu cam | Màu tím | Màu xanh | Màu nâu
      Em ngửi mùi thơm bằng gì? | Mũi | Tai | Mắt | Tay
      Em nghe nhạc bằng gì? | Tai | Mũi | Miệng | Chân
      Bộ phận nào giúp em nhìn thấy? | Mắt | Tai | Lưỡi | Tóc
      Trời mưa em cần mang gì? | Áo mưa | Kính râm | Quạt | Diều
      Người trồng lúa gọi là gì? | Nông dân | Thợ may | Phi công | Ca sĩ
      Ai bắt cướp và giữ trật tự? | Chú công an | Cô ca sĩ | Bác thợ mộc | Chú đầu bếp
      Tàu hỏa chạy ở đâu? | Đường ray | Trên biển | Trên trời | Trong hồ
      Quả gì có gai nhọn, mùi rất thơm nồng? | Sầu riêng | Quả táo | Quả nho | Quả lê
      Cơm được nấu từ gì? | Gạo | Ngô | Khoai | Đậu
      Số điện thoại gọi xe cứu thương là số nào? | 115 | 113 | 114 | 118
      Bị lạc trong siêu thị em nên làm gì? | Tìm cô chú nhân viên | Đi theo người lạ | Trốn đi | Chạy ra đường
      Người lạ cho kẹo, em nên làm gì? | Từ chối và báo bố mẹ | Ăn ngay | Đi theo họ | Giấu đi
      Rác nên bỏ vào đâu? | Thùng rác | Gầm bàn | Sông hồ | Ngoài đường
      Trong truyện Rùa và Thỏ, ai thắng cuộc đua? | Rùa | Thỏ | Cáo | Hòa nhau
      Cô bé quàng khăn đỏ gặp con gì trong rừng? | Chó sói | Con hổ | Con voi | Con khỉ
      Nàng Bạch Tuyết sống cùng mấy chú lùn? | 7 | 5 | 3 | 10
      Trong truyện Cây khế, chim ăn khế trả gì? | Vàng | Gạo | Kẹo | Hoa
  `);
  more(DATA.QUIZ, 'viet', `
      Chữ nào còn thiếu: con c... 🐟 | á | à | o | ê
      Chữ nào còn thiếu: ...ặt trời ☀️ | m | n | b | l
      Chữ nào còn thiếu: con ...ịt 🦆 | v | d | b | th
      Từ nào viết đúng? | ngôi nhà | nghôi nhà | ngôi nhàh | ngôi gnà
      Từ nào viết đúng? | kể chuyện | cể chuyện | kể chuyệng | cể truyện
      Từ nào viết đúng? | con nghé | con ngé | con nghhé | con gnhé
      Từ nào viết đúng? | quyển sách | quển sách | cuyển sách | qyển sách
      "Dài" trái nghĩa với từ nào? | ngắn | cao | to | rộng
      "Béo" trái nghĩa với từ nào? | gầy | to | khỏe | thấp
      "Sáng" trái nghĩa với từ nào? | tối | trưa | nắng | trắng
      "Khóc" trái nghĩa với từ nào? | cười | hát | nói | ngủ
      "Đầu" trái nghĩa với từ nào? | cuối | giữa | tóc | trên
      Từ nào cùng nghĩa với "bố"? | ba | mẹ | anh | bác
      Từ nào cùng nghĩa với "xinh"? | đẹp | xấu | to | nhanh
      Từ nào chỉ đồ dùng học tập? | thước kẻ | cái nồi | cái chăn | đôi đũa
      Từ nào chỉ người trong gia đình? | ông bà | cô giáo | bác sĩ | bạn bè
      Tiếng nào vần với "lan"? | bàn | cây | bút | sông
      Tiếng nào vần với "sao"? | cao | sen | bút | tim
      Chim ... trên cành. Chọn từ đúng: | hót | bơi | sủa | gáy
      Cá ... dưới nước. Chọn từ đúng: | bơi | bay | hót | leo
      Trăm hay không bằng tay ... | quen | sạch | khéo | dài
      Công cha như núi Thái ... | Sơn | Bình | Lan | Nguyên
      Đi hỏi về ... | chào | ngủ | ăn | chơi
      Con hơn cha là nhà có ... | phúc | tiền | cửa | xe
  `);
  more(DATA.QUIZ, 'friends', `
      Nước nào tặng nước Mỹ tượng Nữ thần Tự do? | Pháp | Anh | Ý | Đức
      Thủ đô của Canada là? | Ottawa | Toronto | Vancouver | Montreal
      Thủ đô của Brazil là? | Brasília | Rio de Janeiro | São Paulo | Salvador
      Quốc gia nhỏ nhất thế giới là? | Vatican | Monaco | Singapore | Malta
      Châu lục nào lạnh nhất? | Nam Cực | Châu Âu | Châu Á | Bắc Mỹ
      Ngọn núi cao nhất thế giới so với mực nước biển? | Everest | K2 | Phú Sĩ | Kilimanjaro
      Kim cương được tạo thành từ nguyên tố nào? | Carbon | Sắt | Silic | Vàng
      Công thức hóa học của nước là? | H₂O | CO₂ | O₂ | NaCl
      Người trưởng thành thường có bao nhiêu xương? | 206 | 186 | 256 | 306
      Người lớn có đủ răng khôn thì có mấy răng? | 32 | 28 | 30 | 36
      Hành tinh nào lớn nhất hệ Mặt Trời? | Sao Mộc | Sao Thổ | Trái Đất | Sao Hải Vương
      Ánh sáng Mặt Trời đến Trái Đất mất khoảng bao lâu? | 8 phút | 8 giây | 1 giờ | 1 ngày
      Loài chim nào không biết bay? | Chim cánh cụt | Đại bàng | Chim én | Bồ câu
      Con vật nào chạy nhanh nhất trên cạn? | Báo săn | Sư tử | Ngựa | Thỏ
      Ai viết "Romeo và Juliet"? | Shakespeare | Victor Hugo | Dickens | Tolstoy
      Ai là tác giả truyện ngắn "Chí Phèo"? | Nam Cao | Kim Lân | Vũ Trọng Phụng | Nguyễn Công Hoan
      Ai viết "Cho tôi xin một vé đi tuổi thơ"? | Nguyễn Nhật Ánh | Tô Hoài | Nguyễn Ngọc Tư | Nguyễn Huy Thiệp
      Vua nào đại phá quân Thanh năm 1789? | Quang Trung | Lê Lợi | Gia Long | Trần Hưng Đạo
      Kinh đô của triều Nguyễn ở đâu? | Huế | Hà Nội | Hoa Lư | Thanh Hóa
      Ai lãnh đạo trận Bạch Đằng năm 938? | Ngô Quyền | Lý Thường Kiệt | Trần Hưng Đạo | Lê Hoàn
      Phố cổ Hội An nằm bên dòng sông nào? | Sông Thu Bồn | Sông Hương | Sông Hàn | Sông Hồng
      Đảo lớn nhất Việt Nam là? | Phú Quốc | Cát Bà | Côn Đảo | Lý Sơn
      Bún bò là đặc sản nổi tiếng của nơi nào? | Huế | Hà Nội | Cần Thơ | Hải Phòng
      Pizza Margherita có nguồn gốc từ nước nào? | Ý | Mỹ | Pháp | Hy Lạp
      Món kim chi là của nước nào? | Hàn Quốc | Nhật Bản | Thái Lan | Trung Quốc
      Sốt guacamole làm từ quả gì? | Quả bơ | Quả chanh leo | Dưa chuột | Quả ô liu
      Một đội bóng chuyền có mấy người trên sân? | 6 | 5 | 7 | 11
      Thế vận hội mùa hè tổ chức mấy năm một lần? | 4 | 2 | 3 | 5
      Biểu tượng Olympic có mấy vòng tròn? | 5 | 4 | 6 | 7
      Ai sáng lập Microsoft cùng Paul Allen? | Bill Gates | Steve Jobs | Mark Zuckerberg | Elon Musk
      Phím tắt nào dùng để dán trên Windows? | Ctrl + V | Ctrl + C | Ctrl + X | Ctrl + Z
      Năm nhuận có bao nhiêu ngày? | 366 | 365 | 364 | 367
      Một tá là bao nhiêu? | 12 | 10 | 6 | 20
      Số La Mã "L" bằng bao nhiêu? | 50 | 100 | 10 | 500
      Tổng các góc trong tam giác bằng bao nhiêu độ? | 180 | 90 | 360 | 270
      Có 3 quả cam, lấy đi 2 quả thì bạn có mấy quả? | 2 | 1 | 3 | 0
      Xe đang chạy ở vị trí thứ 3, vượt người thứ 2 thì đứng thứ mấy? | Thứ 2 | Thứ 1 | Thứ 3 | Thứ 4
      1 kg sắt và 1 kg bông, cái nào nặng hơn? | Bằng nhau | Sắt | Bông | Tùy trời mưa
      Tháng nào có 28 ngày? | Tất cả các tháng | Tháng 2 | Tháng 4 | Không tháng nào
      Loại nhạc cụ nào có 6 dây phổ biến nhất? | Guitar | Violin | Đàn bầu | Đàn nguyệt
  `);
  more(DATA.REBUS, 'family', `
      🍞🥚 | bánh mì trứng | Bữa sáng quen thuộc
      🍚🐔 | cơm gà | Món ăn có gạo và thịt
      🍲🐔 | canh gà | Món nước nóng hổi
      🍜🐄 | phở bò | Món nước nổi tiếng của Hà Nội
      🍜🐔 | phở gà | Phở nhưng không có bò
      🍊🥤 | nước cam | Uống nhiều cho khỏe
      🥥🥤 | nước dừa | Uống bằng ống hút cắm vào quả
      🍋🥤 | nước chanh | Chua chua, mát lạnh
      🍉🥤 | nước dưa hấu | Màu đỏ, uống mùa hè
      🍓🍦 | kem dâu | Lạnh, màu hồng
      🍌🍦 | kem chuối | Lạnh, làm từ quả màu vàng
      🍵🥛 | trà sữa | Anh chị rất thích uống
      🍵🍋 | trà chanh | Đồ uống vỉa hè
      🍰🍓 | bánh dâu | Bánh có quả màu đỏ
      ❄️🐻 | gấu tuyết | Con vật trắng ở nơi lạnh
      🐜🔥 | kiến lửa | Nhỏ xíu mà cắn rất đau
      🐍💧 | rắn nước | Bò và bơi ở ao hồ
      🐘🌊 | voi biển | Con vật to lớn ở biển lạnh
      🦀🌊 | cua biển | Có hai càng to
      🦆☁️ | vịt trời | Con vịt biết bay xa
      🐦🏠 | tổ chim | Ở trên cành cây
      🐔🏠 | chuồng gà | Nơi gà ngủ
      🐱🐟 | mèo ăn cá | Con vật và món nó mê nhất
      🐰🥕 | thỏ ăn cà rốt | Con vật tai dài đang ăn
      🐵🌳 | khỉ leo cây | Con vật đang trèo rất giỏi
      📄✈️ | máy bay giấy | Gấp rồi phóng đi
      📄⛵ | thuyền giấy | Gấp rồi thả xuống nước
      ✂️📄 | cắt giấy | Việc làm trong giờ thủ công
      👟⚽ | giày đá bóng | Đi khi ra sân cỏ
      🚪🔑 | khóa cửa | Làm trước khi đi ra ngoài
      🌙⭐ | trăng sao | Có trên trời ban đêm
      👁️🐱 | mắt mèo | Sáng lên trong đêm
      🎈🎂 | tiệc sinh nhật | Có bóng bay và nến
      🚗🎁 | xe chở quà | Ai cũng mong chiếc xe này
      🌧️🏠 | nhà dột | Trời mưa là ướt trong nhà
      🐶😴 | chó ngủ | Con vật giữ nhà đang nghỉ
  `);
  more(DATA.REBUS, 'friends', `
      🐃🐌💧 | trâu chậm uống nước đục | Chậm chân thì thiệt
      🐎🔁🛣️ | ngựa quen đường cũ | Khó bỏ thói xấu
      🐎🤕🌿 | một con ngựa đau cả tàu bỏ cỏ | Đồng cảm với nhau
      🐜🍚🏠 | kiến tha lâu cũng đầy tổ | Kiên trì sẽ thành công
      🎨🐍🦶 | vẽ rắn thêm chân | Làm việc thừa
      🦊🐯 | cáo mượn oai hùm | Dựa hơi kẻ mạnh
      💧⛰️⏳ | nước chảy đá mòn | Bền bỉ làm được việc khó
      🔥🥇💪 | lửa thử vàng gian nan thử sức | Khó khăn mới biết ai giỏi
      ⚒️📌 | có công mài sắt có ngày nên kim | Chăm chỉ sẽ có kết quả
      🍲👀🧭 | ăn trông nồi ngồi trông hướng | Phép lịch sự khi ăn
      ✋🛠️👄 | tay làm hàm nhai | Có làm mới có ăn
      🌙👀🌅 | thức khuya dậy sớm | Rất chăm chỉ
      👩⚪👶 | mẹ tròn con vuông | Lời chúc khi sinh em bé
      📏🐎 | thẳng như ruột ngựa | Nghĩ sao nói vậy
      ⚫🦑 | đen như mực | Rất tối màu
      ⚪❄️ | trắng như tuyết | Màu rất sáng
      😨🐰 | nhát như thỏ đế | Rất hay sợ
      💦🐭 | ướt như chuột lột | Gặp mưa không áo
      🥵🔥 | nóng như lửa | Trời hè hoặc tính cách
      🥶❄️ | lạnh như băng | Không chút hơi ấm
      🥵🌶️ | cay như ớt | Vị làm chảy nước mắt
      💧➡️🔥 | nước xa không cứu được lửa gần | Giúp đỡ ở quá xa
      🛢️🔥 | đổ dầu vào lửa | Làm chuyện căng thẳng hơn
      🎮🔥 | chơi với lửa | Làm việc nguy hiểm
      🍚👕💵 | cơm áo gạo tiền | Nỗi lo hằng ngày
      💵💧 | tiền vào như nước | Lời chúc phát tài
      💵🥣 | tiền trao cháo múc | Trả tiền xong mới nhận hàng
      ⏰🥇 | thời gian là vàng | Đừng lãng phí từng phút
      😴💀 | ngủ như chết | Gọi mãi không dậy
      😂💧 | cười ra nước mắt | Buồn cười quá mức
      👂✈️💨 | tai bay vạ gió | Gặp họa bất ngờ
      💬💨 | lời nói gió bay | Hứa suông
      🌧️⏳ | mưa dầm thấm lâu | Từ từ rồi sẽ hiểu
      ⚡🍽️ | trời đánh tránh bữa ăn | Đừng mắng nhau lúc này
      🐟💧 | như cá gặp nước | Đúng môi trường của mình
      🐶👕 | chó cắn áo rách | Đã nghèo còn gặp nạn
      🐟✋✋ | bắt cá hai tay | Tham hai việc một lúc
      👶🏪 | đem con bỏ chợ | Bỏ mặc người khác
  `);
  more(DATA.SCRAMBLE, 'family', `
      con gà | 🐔 Gáy hoặc đẻ trứng
      con hổ | 🐯 Chúa sơn lâm
      con khỉ | 🐵 Thích leo trèo
      con rùa | 🐢 Có mai, đi chậm
      con vịt | 🦆 Kêu cạc cạc
      sư tử | 🦁 Có bờm to
      cá heo | 🐬 Rất thông minh
      quả cam | 🍊 Vắt lấy nước uống
      quả nho | 🍇 Mọc thành chùm
      dưa hấu | 🍉 Vỏ xanh ruột đỏ
      bánh mì | 🍞 Ăn buổi sáng
      cái kéo | ✂️ Dùng để cắt
      cái mũ | 👒 Đội trên đầu
      đôi giày | 👟 Đi vào chân
      tên lửa | 🚀 Bay vào vũ trụ
      ô tô | 🚗 Có bốn bánh
      tàu hỏa | 🚂 Chạy trên đường ray
      cây thông | 🎄 Trang trí ngày Giáng sinh
      người tuyết | ⛄ Đắp bằng tuyết
      mặt trăng | 🌙 Sáng vào ban đêm
      đám mây | ☁️ Trắng bồng bềnh
      bàn chải | Dùng để đánh răng
      cặp sách | 🎒 Đeo khi đi học
      chìa khóa | 🔑 Dùng để mở cửa
      quả bóng | ⚽ Đá trên sân cỏ
      siêu nhân | 🦸 Bay đi cứu mọi người
      ông già noel | 🎅 Áo đỏ, râu trắng
      kẹo mút | 🍭 Ngọt, có que cầm
  `);
  more(DATA.SCRAMBLE, 'friends', `
      hoài niệm | Nhớ về chuyện xưa
      bình yên | Không lo âu, sóng gió
      xao xuyến | Lòng rung động
      ngưỡng mộ | Khâm phục ai đó
      quyết đoán | Không chần chừ
      kiên nhẫn | Biết chờ đợi
      lãng mạn | Hoa, nến và âm nhạc
      thảnh thơi | Không vướng bận gì
      náo nhiệt | Đông vui, ồn ào
      trà đá vỉa hè | Nơi mọi câu chuyện bắt đầu
      bún đậu mắm tôm | Món ăn dậy mùi
      cơm tấm sườn bì | Đặc sản Sài Gòn
      xe ôm công nghệ | Đặt qua điện thoại
      nhà hát lớn | Công trình ở trung tâm Hà Nội
      vịnh hạ long | Di sản có nghìn đảo đá
      chợ bến thành | Biểu tượng của Sài Gòn
      phố đi bộ | Cuối tuần cấm xe
      tăng ca | Ở lại công ty muộn
      họp phụ huynh | Buổi gặp cô giáo của con
      lì xì | Phong bao màu đỏ
      tất niên | Bữa tiệc cuối năm
      giao thừa | Khoảnh khắc chuyển sang năm mới
      khai trương | Ngày đầu mở cửa hàng
      thượng lộ bình an | Lời chúc người đi xa
      vạn sự như ý | Lời chúc đầu năm
      hội ngộ | Gặp lại sau thời gian dài
      trầm trồ | Tấm tắc khen ngợi
      nghiêng ngả | Không đứng vững
  `);
  window.DATA = DATA;
})();
