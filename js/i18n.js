// 1行が1項目。並びは KEYS と同じ。{…} は差し込み。
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['it', 'Italiano'], ['ko', '한국어'], ['zh-Hant', '繁體中文'], ['id', 'Bahasa Indonesia'],
  ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
  ['hi', 'हिन्दी'], ['bn', 'বাংলা'], ['ur', 'اردو'], ['sw', 'Kiswahili'], ['ta', 'தமிழ்'],
];
export const KEYS = ['title', 'start', 'how', 'back', 'goal', 'limit', 'platform', 'exit', 'gate', 'closed',
  'hGoal', 'hColor', 'hWrong', 'gLR', 'aTurn', 'gUD', 'aStraight', 'gHold', 'aHold', 'sound', 'shake',
  'dead', 'missed', 'win', 'left', 'out', 'taxi', 'late', 'best', 'again', 'share', 'copied', 'walk', 'toTitle', 'trail', 'shortest',
  'n1', 'n2', 'n3', 'n4', 'n5', 't1', 't2', 't3', 't4', 't5', 'next', 'clear', 'pick', 'work', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7',
  'daily', 'once', 'streak', 'wait', 'calm', 'light',
  'paused', 'resume', 'retry', 'giveUp', 'retries', 'privacy', 'adset', 'gTap', 'aTap', 'gDash', 'aDash', 'dash', 'store']; // n=駅の名前 t=駅のひとこと b=ビル;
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
道を間違えると行き止まり。引き返せるが、約8秒失う。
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
最短の道
はじめての駅
五路線の駅
工事中の駅
地下街の駅
斜めの駅
自分の路線の印を、案内板から探そう
似た色ばかり。番号まで読もう
×印の道は通れない。仮の札を見よう
途中からビルの印だけになる。覚えて走ろう
通路は斜めに交わる。矢印の向きをよく見よう
次の駅へ
5つの駅をすべて走り抜けた！
駅を選ぶ
工事中
ほしビル
つきビル
たいようビル
さかなビル
はっぱビル
かさビル
かんむりビル
今日の駅
全員が同じ駅を走る。挑戦は1日1回だけ。
{n}日連続
次の駅まで {t}
画面酔いをおさえる
動きを軽くする
ひと休み
つづける
広告を見て、間違えた分かれ道からやり直す
あきらめる
やり直し{n}回
プライバシーポリシー
広告の設定
左右を軽くたたく
通行人をよける（近づきすぎると足が止まる）
ダッシュボタン
押している間だけ速く走る（息が切れるまで）
ダッシュ
Android アプリ（Google Play）`,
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
A wrong turn is a dead end. You can come back, but you lose about 8 seconds.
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
Shortest route
First Station
Five-Line Station
Station Under Repair
Underground Mall
Slanted Station
Find your line's mark on the signs
The colors look alike. Read the numbers
Crossed-out paths are closed. Look for the temporary sign
Some signs show only buildings. Remember yours
Passages meet at an angle. Watch the arrows
Next station
You ran through all five stations!
Choose a station
Closed
Star Tower
Moon Tower
Sun Tower
Fish Tower
Leaf Tower
Umbrella Tower
Crown Tower
Today's Station
Everyone runs the same station. One try a day.
Day streak: {n}
Next station in {t}
Reduce motion sickness
Light graphics
Paused
Resume
Watch an ad to go back to your wrong turn
Give up
Do-overs: {n}
Privacy policy
Ad settings
Tap left or right
Dodge people (get too close and you stumble to a stop)
Dash button
Hold to run faster until you run out of breath
DASH
Android app (Google Play)`,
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
Un camino equivocado no tiene salida. Puedes volver, pero pierdes unos 8 segundos.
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
Camino más corto
Primera estación
Estación de cinco líneas
Estación en obras
Galería subterránea
Estación diagonal
Busca la marca de tu línea en los carteles
Los colores se parecen. Lee los números
Los pasos tachados están cerrados. Busca el cartel provisional
Algunos carteles solo muestran edificios. Recuerda el tuyo
Los pasillos se cruzan en diagonal. Fíjate en las flechas
Siguiente estación
¡Has recorrido las cinco estaciones!
Elige una estación
En obras
Torre Estrella
Torre Luna
Torre Sol
Torre Pez
Torre Hoja
Torre Paraguas
Torre Corona
La estación de hoy
Todos corren la misma estación. Un intento al día.
Días seguidos: {n}
Próxima estación en {t}
Reducir el mareo
Gráficos ligeros
En pausa
Continuar
Mira un anuncio y vuelve al desvío equivocado
Rendirse
Repeticiones: {n}
Política de privacidad
Ajustes de anuncios
Toca a la izquierda o derecha
Esquiva a la gente (si te acercas mucho, te frenas)
Botón de sprint
Mantén pulsado para correr más, hasta quedarte sin aliento
SPRINT
App para Android (Google Play)`,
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
O caminho errado não tem saída. Dá para voltar, mas você perde uns 8 segundos.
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
Caminho mais curto
Primeira estação
Estação das cinco linhas
Estação em obras
Galeria subterrânea
Estação diagonal
Procure o símbolo da sua linha nas placas
As cores são parecidas. Leia os números
Caminhos riscados estão fechados. Procure a placa provisória
Algumas placas só mostram prédios. Lembre-se do seu
Os corredores se cruzam na diagonal. Observe as setas
Próxima estação
Você passou pelas cinco estações!
Escolha uma estação
Em obras
Torre Estrela
Torre Lua
Torre Sol
Torre Peixe
Torre Folha
Torre Guarda-chuva
Torre Coroa
Estação de hoje
Todos correm na mesma estação. Uma tentativa por dia.
Dias seguidos: {n}
Próxima estação em {t}
Reduzir enjoo
Gráficos leves
Em pausa
Continuar
Veja um anúncio e volte ao desvio errado
Desistir
Novas tentativas: {n}
Política de privacidade
Configurações de anúncios
Toque à esquerda ou à direita
Desvie das pessoas (perto demais, você para)
Botão de arrancada
Segure para correr mais, até perder o fôlego
CORRER
App para Android (Google Play)`,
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
Der falsche Weg ist eine Sackgasse. Du kannst umkehren, verlierst aber etwa 8 Sekunden.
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
Kürzester Weg
Erste Station
Station der fünf Linien
Station im Umbau
Ladenpassage
Schräge Station
Suche das Zeichen deiner Linie auf den Schildern
Die Farben ähneln sich. Lies die Nummern
Durchgestrichene Wege sind gesperrt. Achte auf das Ersatzschild
Manche Schilder zeigen nur Gebäude. Merk dir deins
Die Gänge kreuzen sich schräg. Achte auf die Pfeile
Nächste Station
Alle fünf Stationen geschafft!
Station wählen
Baustelle
Sternturm
Mondturm
Sonnenturm
Fischturm
Blattturm
Schirmturm
Kronenturm
Bahnhof des Tages
Alle laufen durch denselben Bahnhof. Ein Versuch pro Tag.
Tage in Folge: {n}
Nächster Bahnhof in {t}
Übelkeit verringern
Einfache Grafik
Pause
Weiter
Werbung ansehen und an der falschen Abzweigung neu starten
Aufgeben
Neue Versuche: {n}
Datenschutzerklärung
Werbeeinstellungen
Links oder rechts tippen
Leuten ausweichen (zu nah bremst dich aus)
Sprint-Taste
Halten, um schneller zu laufen, bis dir die Luft ausgeht
SPRINT
Android-App (Google Play)`,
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
Un mauvais chemin mène à une impasse. Tu peux revenir, mais tu perds environ 8 secondes.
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
Chemin le plus court
Première station
Station aux cinq lignes
Station en travaux
Galerie souterraine
Station en biais
Cherche le symbole de ta ligne sur les panneaux
Les couleurs se ressemblent. Lis les numéros
Les passages barrés sont fermés. Cherche le panneau provisoire
Certains panneaux n'indiquent que des tours. Retiens la tienne
Les couloirs se croisent en biais. Regarde bien les flèches
Station suivante
Tu as traversé les cinq stations !
Choisis une station
En travaux
Tour Étoile
Tour Lune
Tour Soleil
Tour Poisson
Tour Feuille
Tour Parapluie
Tour Couronne
La gare du jour
Tout le monde court dans la même gare. Un essai par jour.
Jours de suite : {n}
Prochaine gare dans {t}
Réduire le mal des écrans
Graphismes légers
En pause
Reprendre
Regarder une pub pour revenir à la mauvaise bifurcation
Abandonner
Reprises : {n}
Politique de confidentialité
Paramètres des annonces
Toucher à gauche ou à droite
Éviter les passants (trop près, tu t’arrêtes)
Bouton sprint
Maintenir pour courir plus vite, jusqu’à perdre haleine
SPRINT
Appli Android (Google Play)`,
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
La strada sbagliata è un vicolo cieco. Puoi tornare indietro, ma perdi circa 8 secondi.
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
Percorso più breve
Prima stazione
Stazione delle cinque linee
Stazione in lavori
Galleria sotterranea
Stazione obliqua
Cerca il simbolo della tua linea sui cartelli
I colori si somigliano. Leggi i numeri
I passaggi barrati sono chiusi. Cerca il cartello provvisorio
Alcuni cartelli mostrano solo edifici. Ricorda il tuo
I corridoi si incrociano in diagonale. Guarda le frecce
Prossima stazione
Hai attraversato tutte e cinque le stazioni!
Scegli una stazione
Lavori
Torre Stella
Torre Luna
Torre Sole
Torre Pesce
Torre Foglia
Torre Ombrello
Torre Corona
La stazione di oggi
Tutti corrono nella stessa stazione. Un tentativo al giorno.
Giorni di fila: {n}
Prossima stazione tra {t}
Riduci la nausea
Grafica leggera
In pausa
Riprendi
Guarda un annuncio e torna al bivio sbagliato
Rinuncia
Ripetizioni: {n}
Informativa sulla privacy
Impostazioni annunci
Tocca a sinistra o a destra
Schiva le persone (troppo vicino, ti fermi)
Pulsante scatto
Tieni premuto per correre di più, finché hai fiato
SCATTO
App per Android (Google Play)`,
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
길을 잘못 들면 막다른 길. 돌아올 수 있지만 약 8초를 잃습니다.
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
가장 짧은 길
첫 번째 역
다섯 노선의 역
공사 중인 역
지하상가 역
비스듬한 역
안내판에서 내 노선의 표시를 찾으세요
색이 비슷해요. 번호까지 읽으세요
×표 길은 막혔어요. 임시 안내판을 보세요
일부 안내판에는 빌딩만 나와요. 외워 두세요
통로가 비스듬히 만나요. 화살표를 잘 보세요
다음 역으로
다섯 역을 모두 통과했습니다!
역 고르기
공사 중
별 빌딩
달 빌딩
해 빌딩
물고기 빌딩
나뭇잎 빌딩
우산 빌딩
왕관 빌딩
오늘의 역
모두가 같은 역을 달립니다. 도전은 하루 한 번.
연속 {n}일
다음 역까지 {t}
화면 멀미 줄이기
가벼운 그래픽
일시정지
계속하기
광고를 보고 잘못 든 갈림길부터 다시 하기
포기하기
다시 하기 {n}번
개인정보처리방침
광고 설정
왼쪽이나 오른쪽을 가볍게 탭
행인을 피하기 (너무 가까우면 멈칫합니다)
대시 버튼
누르는 동안 빨리 달리기 (숨이 찰 때까지)
대시
Android 앱 (Google Play)`,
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
走錯路就是死路。可以折返，但會損失約8秒。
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
最短路線
第一座車站
五線車站
施工中的車站
地下街車站
斜向車站
從指示牌上找出你的路線標誌
顏色都很像，要看清楚號碼
打叉的路不能走，請看臨時指示牌
有些指示牌只寫大樓，記住你的大樓
通道斜向交會，看清楚箭頭方向
前往下一站
五座車站全部跑完了！
選擇車站
施工中
星星大樓
月亮大樓
太陽大樓
小魚大樓
樹葉大樓
雨傘大樓
皇冠大樓
今日車站
所有人都跑同一座車站，每天只能挑戰一次。
連續 {n} 天
距離下一站 {t}
減輕畫面暈眩
輕量畫面
暫停
繼續
觀看廣告，從走錯的岔路重來
放棄
重來 {n} 次
隱私權政策
廣告設定
輕點左側或右側
閃避行人（太靠近會停下腳步）
衝刺按鈕
按住時跑得更快（直到喘不過氣）
衝刺
Android 應用程式（Google Play）`,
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
Salah jalan berarti jalan buntu. Bisa kembali, tetapi kehilangan sekitar 8 detik.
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
Rute terpendek
Stasiun Pertama
Stasiun Lima Jalur
Stasiun dalam Perbaikan
Mal Bawah Tanah
Stasiun Miring
Cari tanda jalurmu di papan petunjuk
Warnanya mirip. Baca nomornya
Jalan bertanda silang ditutup. Cari papan sementara
Sebagian papan hanya menunjukkan gedung. Ingat gedungmu
Lorong bertemu secara miring. Perhatikan panahnya
Stasiun berikutnya
Kelima stasiun berhasil dilewati!
Pilih stasiun
Ditutup
Menara Bintang
Menara Bulan
Menara Matahari
Menara Ikan
Menara Daun
Menara Payung
Menara Mahkota
Stasiun Hari Ini
Semua orang berlari di stasiun yang sama. Sekali coba per hari.
Hari berturut-turut: {n}
Stasiun berikutnya dalam {t}
Kurangi mabuk gerak
Grafis ringan
Jeda
Lanjutkan
Tonton iklan untuk kembali ke belokan yang salah
Menyerah
Ulangan: {n}
Kebijakan privasi
Setelan iklan
Ketuk kiri atau kanan
Hindari orang (terlalu dekat, langkahmu terhenti)
Tombol lari cepat
Tahan untuk lari lebih cepat sampai kehabisan napas
NGEBUT
Aplikasi Android (Google Play)`,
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
Неверный путь ведёт в тупик. Можно вернуться, но потеряешь около 8 секунд.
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
Кратчайший путь
Первая станция
Станция пяти линий
Станция на ремонте
Подземный пассаж
Косая станция
Ищи знак своей линии на указателях
Цвета похожи. Читай номера
Перечёркнутые проходы закрыты. Ищи временный указатель
На части указателей только здания. Запомни своё
Проходы сходятся наискосок. Следи за стрелками
Следующая станция
Все пять станций пройдены!
Выбери станцию
Ремонт
Башня Звезды
Башня Луны
Башня Солнца
Башня Рыбы
Башня Листа
Башня Зонта
Башня Короны
Станция дня
Все бегут по одной и той же станции. Одна попытка в день.
Дней подряд: {n}
Следующая станция через {t}
Меньше укачивания
Облегчённая графика
Пауза
Продолжить
Посмотреть рекламу и вернуться к неверному повороту
Сдаться
Повторов: {n}
Политика конфиденциальности
Настройки рекламы
Коснуться слева или справа
Обойти прохожих (слишком близко — остановишься)
Кнопка рывка
Удерживай, чтобы бежать быстрее, пока хватает дыхания
РЫВОК
Приложение для Android (Google Play)`,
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
Đi nhầm sẽ gặp ngõ cụt. Bạn có thể quay lại nhưng mất khoảng 8 giây.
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
Đường ngắn nhất
Ga đầu tiên
Ga năm tuyến
Ga đang sửa chữa
Phố ngầm
Ga chéo
Tìm ký hiệu tuyến của bạn trên biển
Màu rất giống nhau. Hãy đọc số
Lối bị gạch chéo đã đóng. Hãy tìm biển tạm
Một số biển chỉ ghi tòa nhà. Hãy nhớ tòa nhà của bạn
Các lối đi giao nhau theo đường chéo. Nhìn kỹ mũi tên
Ga tiếp theo
Bạn đã chạy qua cả năm ga!
Chọn ga
Đang sửa
Tháp Ngôi Sao
Tháp Mặt Trăng
Tháp Mặt Trời
Tháp Con Cá
Tháp Chiếc Lá
Tháp Chiếc Ô
Tháp Vương Miện
Nhà ga hôm nay
Mọi người chạy cùng một nhà ga. Mỗi ngày một lượt.
Số ngày liên tiếp: {n}
Nhà ga tiếp theo sau {t}
Giảm chóng mặt
Đồ họa nhẹ
Tạm dừng
Tiếp tục
Xem quảng cáo để quay lại ngã rẽ sai
Bỏ cuộc
Số lần làm lại: {n}
Chính sách quyền riêng tư
Cài đặt quảng cáo
Chạm bên trái hoặc phải
Tránh người đi đường (quá gần sẽ bị khựng lại)
Nút tăng tốc
Giữ để chạy nhanh hơn cho đến khi hụt hơi
Tăng tốc
Ứng dụng Android (Google Play)`,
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
Yanlış yol çıkmaz sokaktır. Geri dönebilirsin ama yaklaşık 8 saniye kaybedersin.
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
En kısa yol
İlk İstasyon
Beş Hatlı İstasyon
Tadilattaki İstasyon
Yeraltı Çarşısı
Çapraz İstasyon
Tabelalarda hattının işaretini bul
Renkler benziyor. Numaraları oku
Üstü çizili yollar kapalı. Geçici tabelaya bak
Bazı tabelalarda yalnızca binalar var. Seninkini unutma
Koridorlar çapraz kesişiyor. Oklara dikkat et
Sonraki istasyon
Beş istasyonun hepsini geçtin!
İstasyon seç
Kapalı
Yıldız Kulesi
Ay Kulesi
Güneş Kulesi
Balık Kulesi
Yaprak Kulesi
Şemsiye Kulesi
Taç Kulesi
Günün İstasyonu
Herkes aynı istasyonda koşar. Günde tek deneme.
Üst üste gün: {n}
Sonraki istasyona {t}
Baş dönmesini azalt
Hafif grafikler
Duraklatıldı
Devam et
Reklam izle, yanlış sapağa geri dön
Vazgeç
Tekrar: {n}
Gizlilik politikası
Reklam ayarları
Sola veya sağa dokun
İnsanlardan kaç (çok yaklaşırsan durursun)
Depar düğmesi
Nefesin bitene kadar hızlı koşmak için basılı tut
DEPAR
Android uygulaması (Google Play)`,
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
ไปผิดทางจะเจอทางตัน ย้อนกลับได้แต่เสียเวลาราว 8 วินาที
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
ทางที่สั้นที่สุด
สถานีแรก
สถานีห้าสาย
สถานีปิดซ่อม
ย่านร้านค้าใต้ดิน
สถานีทางเฉียง
มองหาสัญลักษณ์สายของคุณบนป้าย
สีคล้ายกันมาก อ่านหมายเลขด้วย
ทางที่มีกากบาทปิดอยู่ ให้ดูป้ายชั่วคราว
บางป้ายบอกแค่ชื่ออาคาร จำอาคารของคุณไว้
ทางเดินตัดกันแบบเฉียง ดูลูกศรให้ดี
สถานีถัดไป
วิ่งผ่านครบทั้งห้าสถานีแล้ว!
เลือกสถานี
ปิดซ่อม
ตึกดาว
ตึกพระจันทร์
ตึกพระอาทิตย์
ตึกปลา
ตึกใบไม้
ตึกร่ม
ตึกมงกุฎ
สถานีวันนี้
ทุกคนวิ่งในสถานีเดียวกัน ลองได้วันละครั้ง
ติดต่อกัน {n} วัน
สถานีถัดไปในอีก {t}
ลดอาการเวียนหัว
กราฟิกแบบเบา
หยุดชั่วคราว
เล่นต่อ
ดูโฆษณาเพื่อกลับไปยังทางแยกที่เลือกผิด
ยอมแพ้
เริ่มใหม่ {n} ครั้ง
นโยบายความเป็นส่วนตัว
การตั้งค่าโฆษณา
แตะด้านซ้ายหรือขวา
หลบผู้คน (ใกล้เกินไปจะชะงัก)
ปุ่มพุ่งตัว
กดค้างเพื่อวิ่งเร็วขึ้นจนกว่าจะหมดแรง
พุ่งตัว
แอป Android (Google Play)`,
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
الطريق الخطأ مسدود. يمكنك العودة، لكنك تخسر نحو 8 ثوانٍ.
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
أقصر طريق
المحطة الأولى
محطة الخطوط الخمسة
محطة قيد الإصلاح
السوق تحت الأرض
المحطة المائلة
ابحث عن علامة خطك على اللافتات
الألوان متشابهة. اقرأ الأرقام
الممرات المشطوبة مغلقة. ابحث عن اللافتة المؤقتة
بعض اللافتات تعرض المباني فقط. تذكّر مبناك
الممرات تتقاطع بشكل مائل. انتبه للأسهم
المحطة التالية
اجتزت المحطات الخمس كلها!
اختر محطة
مغلق
برج النجمة
برج القمر
برج الشمس
برج السمكة
برج الورقة
برج المظلة
برج التاج
محطة اليوم
الجميع يركض في المحطة نفسها. محاولة واحدة في اليوم.
أيام متتالية: {n}
المحطة التالية بعد {t}
تقليل دوار الحركة
رسومات خفيفة
إيقاف مؤقت
متابعة
شاهد إعلانًا وعُد إلى المنعطف الخاطئ
استسلام
مرات الإعادة: {n}
سياسة الخصوصية
إعدادات الإعلانات
انقر يسارًا أو يمينًا
تفادَ المارة (إن اقتربت كثيرًا تتوقف)
زر الانطلاق
اضغط مطولًا لتركض أسرع حتى ينقطع نفسك
انطلق
تطبيق أندرويد (Google Play)`,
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
ग़लत रास्ता आगे बंद है। लौट सकते हैं, पर लगभग 8 सेकंड जाएँगे।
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
सबसे छोटा रास्ता
पहला स्टेशन
पाँच लाइनों का स्टेशन
मरम्मत वाला स्टेशन
भूमिगत बाज़ार
तिरछा स्टेशन
बोर्ड पर अपनी लाइन का निशान ढूँढें
रंग मिलते-जुलते हैं। नंबर भी पढ़ें
कटे हुए रास्ते बंद हैं। अस्थायी बोर्ड देखें
कुछ बोर्ड पर सिर्फ़ इमारतें हैं। अपनी याद रखें
रास्ते तिरछे मिलते हैं। तीर ध्यान से देखें
अगला स्टेशन
आपने पाँचों स्टेशन पार कर लिए!
स्टेशन चुनें
बंद
तारा टावर
चाँद टावर
सूरज टावर
मछली टावर
पत्ती टावर
छाता टावर
ताज टावर
आज का स्टेशन
सब एक ही स्टेशन में दौड़ते हैं। दिन में एक मौका।
लगातार दिन: {n}
अगला स्टेशन {t} में
चक्कर आना कम करें
हल्के ग्राफ़िक्स
रुका हुआ
जारी रखें
विज्ञापन देखकर ग़लत मोड़ से फिर शुरू करें
हार मानें
दोबारा कोशिश: {n}
गोपनीयता नीति
विज्ञापन सेटिंग
बाएँ या दाएँ टैप करें
लोगों से बचें (बहुत पास जाने पर क़दम रुकते हैं)
डैश बटन
दबाए रखें और तेज़ दौड़ें, जब तक साँस न फूले
डैश
Android ऐप (Google Play)`,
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
ভুল পথের শেষে রাস্তা বন্ধ। ফেরা যায়, তবে প্রায় 8 সেকেন্ড নষ্ট হয়।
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
সবচেয়ে ছোট পথ
প্রথম স্টেশন
পাঁচ লাইনের স্টেশন
মেরামত চলা স্টেশন
ভূগর্ভস্থ বাজার
তেরছা স্টেশন
সাইনবোর্ডে আপনার লাইনের চিহ্ন খুঁজুন
রংগুলো প্রায় একই। নম্বর পড়ুন
কাটা চিহ্নের পথ বন্ধ। অস্থায়ী সাইন দেখুন
কিছু সাইনে শুধু ভবন আছে। আপনারটি মনে রাখুন
পথগুলো তেরছাভাবে মেশে। তীর ভালো করে দেখুন
পরের স্টেশন
পাঁচটি স্টেশনই পার করেছেন!
স্টেশন বেছে নিন
বন্ধ
তারা টাওয়ার
চাঁদ টাওয়ার
সূর্য টাওয়ার
মাছ টাওয়ার
পাতা টাওয়ার
ছাতা টাওয়ার
মুকুট টাওয়ার
আজকের স্টেশন
সবাই একই স্টেশনে দৌড়ায়। দিনে একবার সুযোগ।
টানা দিন: {n}
পরের স্টেশন {t} পরে
মাথা ঘোরা কমান
হালকা গ্রাফিক্স
বিরতি
চালিয়ে যান
বিজ্ঞাপন দেখে ভুল মোড় থেকে আবার শুরু করুন
হাল ছাড়ুন
আবার চেষ্টা: {n}
গোপনীয়তা নীতি
বিজ্ঞাপন সেটিংস
বাঁয়ে বা ডানে ট্যাপ
লোকজন এড়িয়ে চলুন (বেশি কাছে গেলে থেমে যাবেন)
ড্যাশ বোতাম
চেপে ধরে রাখলে জোরে দৌড়াবেন, দম ফুরানো পর্যন্ত
ড্যাশ
Android অ্যাপ (Google Play)`,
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
غلط راستہ آگے سے بند ہے۔ واپس آ سکتے ہیں مگر تقریباً 8 سیکنڈ ضائع ہوں گے۔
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
سب سے چھوٹا راستہ
پہلا اسٹیشن
پانچ لائنوں کا اسٹیشن
زیر مرمت اسٹیشن
زیر زمین بازار
ترچھا اسٹیشن
بورڈ پر اپنی لائن کا نشان ڈھونڈیں
رنگ ملتے جلتے ہیں۔ نمبر بھی پڑھیں
کٹے ہوئے راستے بند ہیں۔ عارضی بورڈ دیکھیں
کچھ بورڈوں پر صرف عمارتیں ہیں۔ اپنی یاد رکھیں
راستے ترچھے ملتے ہیں۔ تیر غور سے دیکھیں
اگلا اسٹیشن
آپ نے پانچوں اسٹیشن پار کر لیے!
اسٹیشن چنیں
بند
ستارہ ٹاور
چاند ٹاور
سورج ٹاور
مچھلی ٹاور
پتہ ٹاور
چھتری ٹاور
تاج ٹاور
آج کا اسٹیشن
سب ایک ہی اسٹیشن میں دوڑتے ہیں۔ دن میں ایک موقع۔
لگاتار دن: {n}
اگلا اسٹیشن {t} میں
چکر آنا کم کریں
ہلکے گرافکس
وقفہ
جاری رکھیں
اشتہار دیکھ کر غلط موڑ سے دوبارہ شروع کریں
ہار مانیں
دوبارہ کوشش: {n}
رازداری کی پالیسی
اشتہار کی ترتیبات
بائیں یا دائیں تھپتھپائیں
لوگوں سے بچیں (زیادہ قریب ہوں تو قدم رک جاتے ہیں)
ڈیش بٹن
دبائے رکھیں اور تیز دوڑیں، جب تک سانس نہ پھولے
ڈیش
Android ایپ (Google Play)`,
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
Njia isiyo sahihi imefungwa mwishoni. Unaweza kurudi, lakini utapoteza sekunde 8 hivi.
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
Njia fupi zaidi
Kituo cha Kwanza
Kituo cha Njia Tano
Kituo Kinachokarabatiwa
Maduka ya Chini ya Ardhi
Kituo cha Mshazari
Tafuta alama ya njia yako kwenye vibao
Rangi zinafanana. Soma namba
Njia zenye alama ya X zimefungwa. Tafuta kibao cha muda
Baadhi ya vibao vinaonyesha majengo tu. Kumbuka lako
Njia zinakutana kwa mshazari. Angalia mishale vizuri
Kituo kinachofuata
Umepita vituo vyote vitano!
Chagua kituo
Imefungwa
Mnara wa Nyota
Mnara wa Mwezi
Mnara wa Jua
Mnara wa Samaki
Mnara wa Jani
Mnara wa Mwavuli
Mnara wa Taji
Stesheni ya Leo
Kila mtu anakimbia stesheni ileile. Jaribio moja kwa siku.
Siku mfululizo: {n}
Stesheni ijayo baada ya {t}
Punguza kizunguzungu
Michoro myepesi
Imesitishwa
Endelea
Tazama tangazo urudi kwenye njia panda uliyokosea
Kata tamaa
Marudio: {n}
Sera ya faragha
Mipangilio ya matangazo
Gusa kushoto au kulia
Kwepa watu (ukikaribia sana utasimama)
Kitufe cha mbio
Shikilia ukimbie zaidi hadi upungukiwe na pumzi
MBIO
Programu ya Android (Google Play)`,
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
தவறான வழி முட்டுச்சந்து. திரும்பலாம், ஆனால் சுமார் 8 வினாடிகள் வீணாகும்.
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
மிகக் குறுகிய வழி
முதல் நிலையம்
ஐந்து பாதை நிலையம்
பழுதுபார்ப்பு நிலையம்
நிலத்தடிக் கடைவீதி
சாய்ந்த நிலையம்
பலகைகளில் உங்கள் பாதையின் குறியைத் தேடுங்கள்
நிறங்கள் ஒத்திருக்கும். எண்களைப் படியுங்கள்
குறுக்குக் கோடிட்ட வழிகள் மூடியுள்ளன. தற்காலிகப் பலகையைப் பாருங்கள்
சில பலகைகளில் கட்டடங்கள் மட்டுமே இருக்கும். உங்களுடையதை நினைவில் கொள்ளுங்கள்
வழிகள் சாய்வாகச் சந்திக்கும். அம்புகளைக் கவனியுங்கள்
அடுத்த நிலையம்
ஐந்து நிலையங்களையும் கடந்துவிட்டீர்கள்!
நிலையத்தைத் தேர்ந்தெடு
மூடப்பட்டது
நட்சத்திரக் கோபுரம்
நிலா கோபுரம்
சூரியக் கோபுரம்
மீன் கோபுரம்
இலை கோபுரம்
குடை கோபுரம்
கிரீடக் கோபுரம்
இன்றைய நிலையம்
அனைவரும் ஒரே நிலையத்தில் ஓடுவார்கள். நாளுக்கு ஒரு முயற்சி.
தொடர் நாட்கள்: {n}
அடுத்த நிலையம் {t} இல்
தலைச்சுற்றலைக் குறை
எளிய வரைகலை
இடைநிறுத்தம்
தொடர்
விளம்பரம் பார்த்து, தவறிய திருப்பத்திலிருந்து மீண்டும் ஓடு
கைவிடு
மறுமுயற்சிகள்: {n}
தனியுரிமைக் கொள்கை
விளம்பர அமைப்புகள்
இடது அல்லது வலது தட்டு
மக்களைத் தவிர் (மிக அருகில் சென்றால் நின்றுவிடுவாய்)
வேக ஓட்டப் பொத்தான்
மூச்சு வாங்கும் வரை, அழுத்திப் பிடித்து வேகமாக ஓடு
வேகம்
Android செயலி (Google Play)`,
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
