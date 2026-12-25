// 1行が1項目。並びは KEYS と同じ。{…} は差し込み。
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['it', 'Italiano'], ['ko', '한국어'], ['zh-Hant', '繁體中文'], ['id', 'Bahasa Indonesia'],
  ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
  ['hi', 'हिन्दी'], ['bn', 'বাংলা'], ['ur', 'اردو'], ['sw', 'Kiswahili'], ['ta', 'தமிழ்'],
];
export const KEYS = ['title', 'start', 'how', 'back', 'goal', 'limit', 'platform', 'exit', 'gate', 'closed',
  'hGoal', 'hColor', 'hWrong', 'gLR', 'aTurn', 'gUD', 'aStraight', 'gHold', 'aHold', 'sound', 'shake',
  'dead', 'missed', 'win', 'left', 'out', 'taxi', 'late', 'best', 'again', 'share', 'copied', 'walk', 'toTitle', 'trail', 'shortest'];
const RAW = {
ja: `終電ダッシュ
スタート
遊び方
もどる
{l}号線 {p}番ホームへ
終電まで{s}秒
ホーム
出口
改札
本日の運転は終了しました
頭の上の案内板を読んで、{s}秒以内に終電のホームへ飛び込もう。
青はホーム、黄色は出口。外へ出たら、そこで終わり。
道を間違えると行き止まり。引き返せるが、約10秒失う。
左右になぞる
次の分かれ道で曲がる
上下になぞる
まっすぐ進む・階段を使う
押し続ける
止まって案内板を読む（時間は減り続ける）
音
画面の揺れ
ここじゃない！引き返せ！
案内板に書いてあったのに！
間に合った！
終電まで残り{t}秒
{n}番出口から外へ
タクシー代 {y}円
終電が行ってしまった
自己ベスト
もう1回
シェア
コピーしました
本物の駅では歩きましょう
タイトルへ
あなたの足あと
最短の道`,
en: `Last Train Dash
Start
How to play
Back
Line {l}, Platform {p}
{s} seconds to the last train
Platform
Exit
Gates
Service has ended for today
Read the signs overhead and reach the last train's platform within {s} seconds.
Blue means platforms, yellow means exits. Step outside and it's over.
A wrong turn is a dead end. You can come back, but you lose about 10 seconds.
Swipe left or right
Turn at the next junction
Swipe up or down
Go straight or take the stairs
Press and hold
Stop to read the sign (the clock keeps running)
Sound
Screen shake
Not here! Turn back!
It was right there on the sign!
You made it!
{t} seconds to spare
You left through Exit {n}
Taxi home: ¥{y}
The last train is gone
Best
Try again
Share
Copied
At a real station, please walk
Title screen
Your footprints
Shortest route`,
es: `Corre al último tren
Empezar
Cómo se juega
Volver
Línea {l}, andén {p}
{s} segundos para el último tren
Andén
Salida
Torniquetes
El servicio de hoy ha terminado
Lee los carteles y llega al andén del último tren en {s} segundos.
Azul: andenes. Amarillo: salidas. Si sales a la calle, se acabó.
Un camino equivocado no tiene salida. Puedes volver, pero pierdes unos 10 segundos.
Desliza a los lados
Girar en el próximo cruce
Desliza arriba o abajo
Seguir recto o usar la escalera
Mantén pulsado
Parar a leer el cartel (el tiempo sigue corriendo)
Sonido
Vibración de pantalla
¡Aquí no es! ¡Da la vuelta!
¡Lo ponía en el cartel!
¡Has llegado!
Te sobraron {t} segundos
Has salido por la salida {n}
Taxi a casa: {y} yenes
El último tren se ha ido
Récord
Otra vez
Compartir
Copiado
En una estación de verdad, camina
Inicio
Tus huellas
Camino más corto`,
pt: `Corra para o Último Trem
Começar
Como jogar
Voltar
Linha {l}, plataforma {p}
{s} segundos para o último trem
Plataforma
Saída
Catracas
O serviço de hoje terminou
Leia as placas e chegue à plataforma do último trem em {s} segundos.
Azul: plataformas. Amarelo: saídas. Se for para a rua, acabou.
O caminho errado não tem saída. Dá para voltar, mas você perde uns 10 segundos.
Deslize para os lados
Virar no próximo cruzamento
Deslize para cima ou para baixo
Seguir reto ou usar a escada
Toque e segure
Parar para ler a placa (o tempo continua correndo)
Som
Tremor da tela
Não é aqui! Volte!
Estava escrito na placa!
Você conseguiu!
Sobraram {t} segundos
Você saiu pela saída {n}
Táxi para casa: {y} ienes
O último trem já foi
Recorde
De novo
Compartilhar
Copiado
Em uma estação de verdade, ande
Início
Suas pegadas
Caminho mais curto`,
de: `Sprint zum letzten Zug
Start
Spielanleitung
Zurück
Linie {l}, Gleis {p}
{s} Sekunden bis zum letzten Zug
Gleis
Ausgang
Sperren
Betrieb für heute beendet
Lies die Schilder über dir und erreiche in {s} Sekunden das Gleis des letzten Zugs.
Blau heißt Gleise, Gelb heißt Ausgänge. Wer draußen landet, hat verloren.
Der falsche Weg ist eine Sackgasse. Du kannst umkehren, verlierst aber etwa 10 Sekunden.
Nach links oder rechts wischen
An der nächsten Kreuzung abbiegen
Nach oben oder unten wischen
Geradeaus oder über die Treppe
Gedrückt halten
Stehen bleiben und lesen (die Uhr läuft weiter)
Ton
Bildwackeln
Hier nicht! Umkehren!
Es stand doch auf dem Schild!
Geschafft!
Noch {t} Sekunden übrig
Durch Ausgang {n} nach draußen
Taxi nach Hause: {y} Yen
Der letzte Zug ist weg
Bestzeit
Nochmal
Teilen
Kopiert
Im echten Bahnhof bitte gehen
Startseite
Deine Spuren
Kürzester Weg`,
fr: `Vite, le dernier train !
Jouer
Comment jouer
Retour
Ligne {l}, quai {p}
{s} secondes avant le dernier train
Quai
Sortie
Portillons
Le service est terminé pour aujourd'hui
Lis les panneaux et rejoins le quai du dernier train en {s} secondes.
Bleu : les quais. Jaune : les sorties. Si tu sors, c'est fini.
Un mauvais chemin mène à une impasse. Tu peux revenir, mais tu perds environ 10 secondes.
Glisse à gauche ou à droite
Tourner au prochain croisement
Glisse vers le haut ou le bas
Aller tout droit ou prendre l'escalier
Appuie longuement
S'arrêter pour lire (le temps continue de filer)
Son
Tremblement de l'écran
Ce n'est pas ici ! Demi-tour !
C'était écrit sur le panneau !
À temps !
Il restait {t} secondes
Dehors par la sortie {n}
Taxi : {y} yens
Le dernier train est parti
Record
Rejouer
Partager
Copié
Dans une vraie gare, marchez
Accueil
Tes pas
Chemin le plus court`,
it: `Corsa all'ultimo treno
Inizia
Come si gioca
Indietro
Linea {l}, binario {p}
{s} secondi all'ultimo treno
Binario
Uscita
Tornelli
Il servizio di oggi è terminato
Leggi i cartelli e raggiungi il binario dell'ultimo treno in {s} secondi.
Blu: binari. Giallo: uscite. Se esci in strada, è finita.
La strada sbagliata è un vicolo cieco. Puoi tornare indietro, ma perdi circa 10 secondi.
Scorri a sinistra o a destra
Svolta al prossimo incrocio
Scorri su o giù
Vai dritto o prendi le scale
Tieni premuto
Fermati a leggere (il tempo continua a scorrere)
Audio
Vibrazione dello schermo
Non è qui! Torna indietro!
C'era scritto sul cartello!
Ce l'hai fatta!
Mancavano {t} secondi
Sei uscito dall'uscita {n}
Taxi per casa: {y} yen
L'ultimo treno è partito
Record
Riprova
Condividi
Copiato
In una vera stazione, cammina
Schermata iniziale
Le tue orme
Percorso più breve`,
ko: `막차를 향해 달려라
시작
게임 방법
뒤로
{l}호선, {p}번 승강장
막차까지 {s}초
승강장
출구
개찰구
오늘 운행이 종료되었습니다
머리 위 안내판을 읽고 {s}초 안에 막차 승강장으로 뛰어드세요.
파란색은 승강장, 노란색은 출구. 밖으로 나가면 끝입니다.
길을 잘못 들면 막다른 길. 돌아올 수 있지만 약 10초를 잃습니다.
좌우로 밀기
다음 갈림길에서 돌기
위아래로 밀기
직진하거나 계단 이용하기
길게 누르기
멈춰서 안내판 읽기 (시간은 계속 흐름)
소리
화면 흔들림
여기가 아니야! 돌아가!
안내판에 쓰여 있었는데!
막차 탑승 성공!
막차까지 {t}초 남음
{n}번 출구로 나와 버렸다
택시비 {y}엔
막차가 떠나 버렸다
최고 기록
다시 하기
공유
복사했습니다
실제 역에서는 걸어 주세요
첫 화면
내 발자국
가장 짧은 길`,
'zh-Hant': `末班車衝刺
開始
玩法說明
返回
前往{l}號線 {p}號月台
距離末班車還有{s}秒
月台
出口
驗票口
今日營運已結束
看懂頭上的指示牌，在{s}秒內衝進末班車的月台。
藍色是月台，黃色是出口。一走到外面就結束。
走錯路就是死路。可以折返，但會損失約10秒。
左右滑動
在下一個岔路轉彎
上下滑動
直走或走樓梯
按住不放
停下來看指示牌（時間仍會減少）
聲音
畫面晃動
不是這裡！快回頭！
指示牌上明明有寫！
趕上了！
距離末班車還剩{t}秒
從{n}號出口走到外面了
計程車費 {y}日圓
末班車開走了
最佳紀錄
再玩一次
分享
已複製
在真正的車站請用走的
回到首頁
你的足跡
最短路線`,
id: `Kejar Kereta Terakhir
Mulai
Cara bermain
Kembali
Jalur {l}, peron {p}
{s} detik lagi kereta terakhir
Peron
Keluar
Gerbang tiket
Layanan hari ini telah berakhir
Baca papan petunjuk di atas dan capai peron kereta terakhir dalam {s} detik.
Biru untuk peron, kuning untuk pintu keluar. Kalau sampai ke luar, permainan selesai.
Salah jalan berarti jalan buntu. Bisa kembali, tetapi kehilangan sekitar 10 detik.
Geser ke kiri atau kanan
Belok di persimpangan berikutnya
Geser ke atas atau bawah
Jalan lurus atau lewat tangga
Tekan dan tahan
Berhenti untuk membaca papan (waktu tetap berjalan)
Suara
Guncangan layar
Bukan di sini! Balik!
Padahal tertulis di papan!
Berhasil naik!
Sisa {t} detik
Keluar lewat pintu {n}
Ongkos taksi: {y} yen
Kereta terakhir sudah pergi
Rekor
Main lagi
Bagikan
Tersalin
Di stasiun sungguhan, berjalanlah
Layar awal
Jejak kakimu
Rute terpendek`,
ru: `Успей на последний поезд
Начать
Как играть
Назад
Линия {l}, платформа {p}
До последнего поезда {s} с
Платформа
Выход
Турникеты
На сегодня движение закончено
Читай указатели над головой и доберись до платформы последнего поезда за {s} секунд.
Синий — платформы, жёлтый — выходы. Вышел на улицу — игра окончена.
Неверный путь ведёт в тупик. Можно вернуться, но потеряешь около 10 секунд.
Проведи влево или вправо
Повернуть на следующей развилке
Проведи вверх или вниз
Идти прямо или по лестнице
Нажми и держи
Остановиться и прочитать указатель (время идёт)
Звук
Тряска экрана
Не сюда! Назад!
На указателе же было написано!
Успели!
В запасе {t} с
На улицу через выход {n}
Такси домой: {y} иен
Последний поезд ушёл
Рекорд
Ещё раз
Поделиться
Скопировано
На настоящей станции не бегайте
На главную
Твои следы
Кратчайший путь`,
vi: `Chạy kịp chuyến tàu cuối
Bắt đầu
Cách chơi
Quay lại
Tuyến {l}, sân ga {p}
Còn {s} giây đến chuyến tàu cuối
Sân ga
Lối ra
Cổng soát vé
Hôm nay đã ngừng chạy tàu
Đọc biển chỉ dẫn trên đầu và tới sân ga của chuyến tàu cuối trong {s} giây.
Xanh dương là sân ga, vàng là lối ra. Ra ngoài là thua.
Đi nhầm sẽ gặp ngõ cụt. Bạn có thể quay lại nhưng mất khoảng 10 giây.
Vuốt sang trái hoặc phải
Rẽ ở ngã rẽ tiếp theo
Vuốt lên hoặc xuống
Đi thẳng hoặc đi cầu thang
Nhấn giữ
Dừng lại đọc biển (thời gian vẫn trôi)
Âm thanh
Rung màn hình
Không phải đây! Quay lại!
Trên biển có ghi mà!
Kịp rồi!
Còn dư {t} giây
Ra ngoài qua lối ra {n}
Tiền taxi: {y} yên
Chuyến tàu cuối đã chạy mất
Kỷ lục
Chơi lại
Chia sẻ
Đã sao chép
Ở nhà ga thật, hãy đi bộ
Màn hình chính
Dấu chân của bạn
Đường ngắn nhất`,
tr: `Son Trene Koş
Başla
Nasıl oynanır
Geri
{l} numaralı hat, peron {p}
Son trene {s} saniye
Peron
Çıkış
Turnikeler
Bugünkü seferler sona erdi
Başının üstündeki tabelaları oku ve {s} saniye içinde son trenin peronuna ulaş.
Mavi peron, sarı çıkış demek. Dışarı çıkarsan oyun biter.
Yanlış yol çıkmaz sokaktır. Geri dönebilirsin ama yaklaşık 10 saniye kaybedersin.
Sola veya sağa kaydır
Sonraki kavşakta dön
Yukarı veya aşağı kaydır
Düz git veya merdiveni kullan
Basılı tut
Durup tabelayı oku (süre işlemeye devam eder)
Ses
Ekran sarsıntısı
Burası değil! Geri dön!
Tabelada yazıyordu!
Yetiştin!
{t} saniye kala bindin
{n} numaralı çıkıştan dışarı çıktın
Taksi ücreti: {y} yen
Son tren gitti
En iyi
Tekrar oyna
Paylaş
Kopyalandı
Gerçek istasyonda lütfen yürü
Ana ekran
Ayak izlerin
En kısa yol`,
th: `วิ่งให้ทันรถไฟเที่ยวสุดท้าย
เริ่ม
วิธีเล่น
กลับ
สาย {l} ชานชาลา {p}
อีก {s} วินาทีรถไฟเที่ยวสุดท้ายจะออก
ชานชาลา
ทางออก
ประตูตรวจตั๋ว
วันนี้หมดเวลาให้บริการแล้ว
อ่านป้ายเหนือศีรษะ แล้วไปให้ถึงชานชาลารถไฟเที่ยวสุดท้ายภายใน {s} วินาที
สีน้ำเงินคือชานชาลา สีเหลืองคือทางออก ถ้าออกไปข้างนอกเกมจบทันที
ไปผิดทางจะเจอทางตัน ย้อนกลับได้แต่เสียเวลาราว 10 วินาที
ปัดซ้ายหรือขวา
เลี้ยวที่ทางแยกถัดไป
ปัดขึ้นหรือลง
ตรงไปหรือใช้บันได
กดค้าง
หยุดอ่านป้าย (เวลายังเดินต่อ)
เสียง
การสั่นของภาพ
ไม่ใช่ที่นี่! ย้อนกลับ!
ป้ายก็เขียนไว้แล้วนี่นา!
ทันแล้ว!
เหลืออีก {t} วินาที
หลุดออกไปทางออก {n}
ค่าแท็กซี่ {y} เยน
รถไฟเที่ยวสุดท้ายออกไปแล้ว
สถิติดีที่สุด
เล่นอีกครั้ง
แชร์
คัดลอกแล้ว
ในสถานีจริงโปรดเดิน
หน้าแรก
รอยเท้าของคุณ
ทางที่สั้นที่สุด`,
ar: `الحق بالقطار الأخير
ابدأ
طريقة اللعب
رجوع
الخط {l}، الرصيف {p}
{s} ثانية على القطار الأخير
رصيف
مخرج
البوابات
انتهت الخدمة لهذا اليوم
اقرأ اللافتات فوق رأسك وابلغ رصيف القطار الأخير خلال {s} ثانية.
الأزرق للأرصفة والأصفر للمخارج. إن خرجت إلى الشارع انتهت اللعبة.
الطريق الخطأ مسدود. يمكنك العودة، لكنك تخسر نحو 10 ثوانٍ.
اسحب يمينًا أو يسارًا
انعطف عند المفترق التالي
اسحب لأعلى أو لأسفل
سر مباشرة أو استخدم الدرج
اضغط مطولًا
توقف لقراءة اللافتة (الوقت يستمر)
الصوت
اهتزاز الشاشة
ليس هنا! ارجع!
كان مكتوبًا على اللافتة!
لحقت به!
الوقت المتبقي: {t} ثانية
خرجت من المخرج {n}
أجرة التاكسي: {y} ين
رحل القطار الأخير
أفضل نتيجة
مرة أخرى
مشاركة
تم النسخ
في المحطات الحقيقية، امشِ ولا تركض
الشاشة الرئيسية
آثار خطواتك
أقصر طريق`,
hi: `आख़िरी ट्रेन की दौड़
शुरू करें
कैसे खेलें
वापस
लाइन {l}, प्लेटफ़ॉर्म {p}
आख़िरी ट्रेन में {s} सेकंड
प्लेटफ़ॉर्म
निकास
टिकट गेट
आज की सेवा समाप्त हो गई है
ऊपर लगे बोर्ड पढ़ें और {s} सेकंड में आख़िरी ट्रेन के प्लेटफ़ॉर्म तक पहुँचें।
नीला यानी प्लेटफ़ॉर्म, पीला यानी निकास। बाहर निकले तो खेल ख़त्म।
ग़लत रास्ता आगे बंद है। लौट सकते हैं, पर लगभग 10 सेकंड जाएँगे।
बाएँ या दाएँ स्वाइप करें
अगले मोड़ पर मुड़ें
ऊपर या नीचे स्वाइप करें
सीधे जाएँ या सीढ़ी लें
दबाकर रखें
रुककर बोर्ड पढ़ें (समय चलता रहेगा)
आवाज़
स्क्रीन का हिलना
यहाँ नहीं! वापस मुड़ो!
बोर्ड पर तो लिखा था!
ट्रेन मिल गई!
{t} सेकंड बाकी थे
निकास {n} से बाहर निकल गए
टैक्सी का किराया: {y} येन
आख़िरी ट्रेन निकल गई
सर्वश्रेष्ठ
फिर खेलें
शेयर करें
कॉपी हो गया
असली स्टेशन पर चलकर जाएँ
मुख्य स्क्रीन
आपके क़दमों के निशान
सबसे छोटा रास्ता`,
bn: `শেষ ট্রেন ধরার দৌড়
শুরু
কীভাবে খেলবেন
ফিরে যান
লাইন {l}, প্ল্যাটফর্ম {p}
শেষ ট্রেনের বাকি {s} সেকেন্ড
প্ল্যাটফর্ম
বাহির
টিকিট গেট
আজকের পরিষেবা শেষ
মাথার উপরের সাইনবোর্ড পড়ে {s} সেকেন্ডের মধ্যে শেষ ট্রেনের প্ল্যাটফর্মে পৌঁছান।
নীল মানে প্ল্যাটফর্ম, হলুদ মানে বাহির। বাইরে বেরোলেই খেলা শেষ।
ভুল পথের শেষে রাস্তা বন্ধ। ফেরা যায়, তবে প্রায় 10 সেকেন্ড নষ্ট হয়।
বামে বা ডানে সোয়াইপ করুন
পরের মোড়ে ঘুরুন
উপরে বা নিচে সোয়াইপ করুন
সোজা যান বা সিঁড়ি ব্যবহার করুন
চেপে ধরে রাখুন
থেমে সাইনবোর্ড পড়ুন (সময় চলতেই থাকবে)
শব্দ
স্ক্রিনের কাঁপুনি
এখানে নয়! ফিরে যান!
সাইনবোর্ডেই তো লেখা ছিল!
ট্রেন ধরেছেন!
{t} সেকেন্ড বাকি ছিল
{n} নম্বর গেট দিয়ে বাইরে
ট্যাক্সি ভাড়া: {y} ইয়েন
শেষ ট্রেন চলে গেছে
সেরা
আবার খেলুন
শেয়ার
কপি হয়েছে
আসল স্টেশনে হেঁটে চলুন
মূল পর্দা
আপনার পায়ের ছাপ
সবচেয়ে ছোট পথ`,
ur: `آخری ٹرین کی دوڑ
شروع کریں
کھیلنے کا طریقہ
واپس
لائن {l}، پلیٹ فارم {p}
آخری ٹرین میں {s} سیکنڈ
پلیٹ فارم
باہر
ٹکٹ گیٹ
آج کی سروس ختم ہو گئی ہے
اوپر لگے بورڈ پڑھیں اور {s} سیکنڈ میں آخری ٹرین کے پلیٹ فارم تک پہنچیں۔
نیلا یعنی پلیٹ فارم، پیلا یعنی باہر کا راستہ۔ باہر نکلے تو کھیل ختم۔
غلط راستہ آگے سے بند ہے۔ واپس آ سکتے ہیں مگر تقریباً 10 سیکنڈ ضائع ہوں گے۔
بائیں یا دائیں سوائپ کریں
اگلے موڑ پر مڑیں
اوپر یا نیچے سوائپ کریں
سیدھا جائیں یا سیڑھیاں لیں
دبا کر رکھیں
رک کر بورڈ پڑھیں (وقت چلتا رہے گا)
آواز
اسکرین کا ہلنا
یہاں نہیں! واپس مڑیں!
بورڈ پر تو لکھا تھا!
ٹرین مل گئی!
{t} سیکنڈ باقی تھے
راستہ {n} سے باہر نکل گئے
ٹیکسی کا کرایہ: {y} ین
آخری ٹرین نکل گئی
بہترین
دوبارہ کھیلیں
شیئر کریں
کاپی ہو گیا
اصلی اسٹیشن پر پیدل چلیں
مرکزی اسکرین
آپ کے قدموں کے نشان
سب سے چھوٹا راستہ`,
sw: `Kimbilia Treni ya Mwisho
Anza
Jinsi ya kucheza
Rudi
Njia {l}, jukwaa {p}
Sekunde {s} hadi treni ya mwisho
Jukwaa
Kutoka
Lango la tiketi
Huduma ya leo imekwisha
Soma vibao vilivyo juu na ufike kwenye jukwaa la treni ya mwisho ndani ya sekunde {s}.
Bluu ni majukwaa, njano ni njia za kutoka. Ukitoka nje, mchezo umekwisha.
Njia isiyo sahihi imefungwa mwishoni. Unaweza kurudi, lakini utapoteza sekunde 10 hivi.
Telezesha kushoto au kulia
Pinda kwenye njia panda ijayo
Telezesha juu au chini
Nenda moja kwa moja au tumia ngazi
Bonyeza na ushikilie
Simama usome kibao (muda unaendelea kwenda)
Sauti
Mtikisiko wa skrini
Si hapa! Rudi nyuma!
Ilikuwa imeandikwa kwenye kibao!
Umewahi!
Zilibaki sekunde {t}
Umetoka nje kupitia mlango {n}
Nauli ya teksi: yeni {y}
Treni ya mwisho imeondoka
Rekodi
Cheza tena
Shiriki
Imenakiliwa
Kwenye kituo halisi, tembea
Mwanzo
Nyayo zako
Njia fupi zaidi`,
ta: `கடைசி ரயிலைப் பிடி
தொடங்கு
விளையாடும் முறை
திரும்பு
பாதை {l}, நடைமேடை {p}
கடைசி ரயிலுக்கு {s} வினாடிகள்
நடைமேடை
வெளியேறு
டிக்கெட் வாயில்
இன்றைய சேவை முடிந்தது
தலைக்கு மேலுள்ள பலகைகளைப் படித்து, {s} வினாடிகளுக்குள் கடைசி ரயிலின் நடைமேடையை அடையுங்கள்.
நீலம் நடைமேடை, மஞ்சள் வெளியேறும் வழி. வெளியே சென்றால் ஆட்டம் முடிந்தது.
தவறான வழி முட்டுச்சந்து. திரும்பலாம், ஆனால் சுமார் 10 வினாடிகள் வீணாகும்.
இடம் அல்லது வலம் தேய்க்கவும்
அடுத்த சந்திப்பில் திரும்பவும்
மேல் அல்லது கீழ் தேய்க்கவும்
நேராகச் செல்லவும் அல்லது படிக்கட்டில் செல்லவும்
அழுத்திப் பிடிக்கவும்
நின்று பலகையைப் படிக்கவும் (நேரம் ஓடிக்கொண்டே இருக்கும்)
ஒலி
திரை அதிர்வு
இங்கே இல்லை! திரும்பு!
பலகையில் எழுதியிருந்ததே!
ரயிலைப் பிடித்துவிட்டீர்கள்!
{t} வினாடிகள் மீதம்
வெளியேறும் வழி {n} வழியாக வெளியே வந்துவிட்டீர்கள்
டாக்ஸி கட்டணம்: {y} யென்
கடைசி ரயில் சென்றுவிட்டது
சிறந்த சாதனை
மீண்டும் விளையாடு
பகிர்
நகலெடுக்கப்பட்டது
உண்மையான நிலையத்தில் நடந்து செல்லுங்கள்
முதல் திரை
உங்கள் காலடித் தடங்கள்
மிகக் குறுகிய வழி`,
};
export const TABLE = {};
for (const [code] of LANGS) {
  const lines = RAW[code].split('\n');
  if (lines.length !== KEYS.length) throw new Error(`${code}: ${lines.length} lines`);
  TABLE[code] = Object.fromEntries(KEYS.map((k, i) => [k, lines[i]]));
}
let lang = 'en';
export const getLang = () => lang;
export const isRTL = () => lang === 'ar' || lang === 'ur';
export function setLang(code) { if (TABLE[code]) lang = code; return lang; }
export function detectLang(saved) {
  const match = t => {
    if (!t) return null;
    const s = t.toLowerCase();
    if (s.startsWith('zh')) return 'zh-Hant';
    if (s === 'in' || s.startsWith('in-')) return 'id';
    return LANGS.find(([c]) => c === s.split('-')[0])?.[0];
  };
  const list = [new URLSearchParams(location.search).get('lang'), saved, ...(navigator.languages || [navigator.language])];
  for (const t of list) { const m = match(t); if (m) return m; }
  return 'en';
}
export const t = (key, vars = {}) => TABLE[lang][key].replace(/\{(\w)\}/g, (_, k) => vars[k] ?? '');
