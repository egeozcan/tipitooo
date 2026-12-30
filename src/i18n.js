// English and Turkish UI strings, game metadata, and spoken-line translations.
// Games remain untouched in English and pass lines to kit.say/instruction/cheer;
// when Turkish is active, every line is translated here and matched to pregenerated speech.

export const LANGS = ['tr', 'en'];

export const UI = {
  en: {
    pageDesc: 'Twenty-four gentle minigames for children aged four and up. No reading, no losing, no ads.',
    lands: {
      sky: { name: 'The sky', say: 'Up in the sky!' },
      forest: { name: 'The forest', say: 'Into the forest!' },
      farm: { name: 'The farm', say: 'Down on the farm!' },
      town: { name: 'The town', say: 'Into town!' },
      sea: { name: 'The sea', say: 'Splash! The sea!' },
    },
    sound: 'Sound',
    grownUps: 'Grown-ups',
    tipi: 'Tipi the toucan',
    tipiSay: 'Tipi-tooo!',
    landsNav: 'Lands',
    langSwitch: 'Türkçe',
    langLabel: 'Language: English. Switch to Turkish',
    langGreeting: 'Tipi-tooo!',
    played: title => `${title}, played`,
    infoTitle: 'For grown-ups',
    close: 'Close',
    infoP1: n => `Tipitooo has ${n} games for children aged four and up. No reading is needed, nobody can lose, and there are no ads, purchases or accounts. Stickers are kept only on this device.`,
    infoP2: 'A helping hand appears when a child pauses for a while. Tapping Tipi in the corner of a game repeats what to do. The speaker on the first page turns all sound off and on.',
    colGame: 'Game',
    colSkill: 'What it practises',
    clearStickers: 'Take off all stickers',
    clearConfirm: 'Really take them all off? Tap again',
    home: 'Back to all games',
    repeat: 'Say it again',
    progress: (done, total) => `${done} of ${total}`,
    playAgain: 'Play again',
    allGames: 'All games',
    tryAgain: 'Try again',
    winLines: ['Tipi-tooo! You got a sticker!', 'Tipi-tooo! What a team!', 'Tipi-tooo! That was great!'],
    praise: ['You did it!', 'Hooray!', 'That was fun!', 'Look at that!', 'Wonderful!', 'Yes! You helped!', 'Tipi-too! Great work!'],
  },
  tr: {
    pageDesc: 'Dört yaş ve üzeri çocuklar için yirmi dört sevimli mini oyun. Okuma yok, kaybetmek yok, reklam yok.',
    lands: {
      sky: { name: 'Gökyüzü', say: 'Yukarı, gökyüzüne!' },
      forest: { name: 'Orman', say: 'Ormanın derinliklerine!' },
      farm: { name: 'Çiftlik', say: 'Çiftliğe inelim!' },
      town: { name: 'Kasaba', say: 'Kasabaya gidelim!' },
      sea: { name: 'Deniz', say: 'Şap şup! Denize!' },
    },
    sound: 'Ses',
    grownUps: 'Büyükler',
    tipi: 'Tukan Tipi',
    tipiSay: 'Tipi-tooo!',
    landsNav: 'Diyarlar',
    langSwitch: 'EN',
    langLabel: 'Dil: Türkçe. İngilizceye geç',
    langGreeting: 'Tipi-tooo! Hadi oynayalım!',
    played: title => `${title}, oynandı`,
    infoTitle: 'Büyükler için',
    close: 'Kapat',
    infoP1: n => `Tipitooo, dört yaş ve üzeri çocuklar için ${n} oyundan oluşur. Okuma gerekmez, kimse kaybetmez; reklam, satın alma ya da hesap yoktur. Çıkartmalar yalnızca bu cihazda saklanır.`,
    infoP2: 'Çocuk bir süre duraksadığında yardımcı bir el görünür. Oyunun köşesindeki Tipi’ye dokunmak ne yapılacağını tekrar söyler. Ana sayfadaki hoparlör tüm sesleri açar ve kapatır.',
    colGame: 'Oyun',
    colSkill: 'Neler kazandırır',
    clearStickers: 'Tüm çıkartmaları kaldır',
    clearConfirm: 'Hepsini gerçekten kaldıralım mı? Tekrar dokun',
    home: 'Tüm oyunlara dön',
    repeat: 'Tekrar söyle',
    progress: (done, total) => `${total} üzerinden ${done}`,
    playAgain: 'Tekrar oyna',
    allGames: 'Tüm oyunlar',
    tryAgain: 'Tekrar dene',
    winLines: ['Tipi-tooo! Bir çıkartma kazandın!', 'Tipi-tooo! Harika bir takımız!', 'Tipi-tooo! Çok güzel oldu!'],
    praise: ['Başardın!', 'Yaşasın!', 'Çok eğlenceliydi!', 'Şuna bak!', 'Harika!', 'Evet! Yardım ettin!', 'Tipi-tooo! Süper iş!'],
  },
};

export const GAMES_TR = {
  'yarn-yak': { title: 'Yünlü Yak', say: 'Yünlü Yak!', skill: 'Sekize kadar sırayla sayma' },
  'honk-line': { title: 'Vak Vak Kuyruğu', say: 'Vak Vak Kuyruğu!', skill: 'Yönlendirme, yakalama ve halka çizme' },
  'prickly-hug': { title: 'Dikenli Sarılma', say: 'Dikenli Sarılma!', skill: 'Şekilleri yerleştirme ve büyük şekiller oluşturma' },
  'llama-la-la': { title: 'Lama La La', say: 'Lama La La!', skill: 'İnce ve kalın sesler, melodinin şeklini duyma' },
  'wheres-granny': { title: 'Ninem Nerede?', say: 'Ninem Nerede?', skill: 'Dikkatlice bakma ve ipuçlarını birleştirme' },
  'shadow-sneeze': { title: 'Gölge Hapşırığı', say: 'Gölge Hapşırığı! Hapşu!', skill: 'Şekilleri gölgeleriyle eşleştirme' },
  'cheeky-chipmunks': { title: 'Yaramaz Sincaplar', say: 'Yaramaz Sincaplar!', skill: 'Eşyaların nereye gittiğini hatırlama' },
  'stretchy-weasel': { title: 'Uzayan Gelincik', say: 'Uzayan Gelincik!', skill: 'Yol planlama' },
  'popcorn-pony': { title: 'Patlamış Midilli', say: 'Patlamış Midilli!', skill: 'Beşe kadar sayma ve kaç tane daha gerektiğini bulma' },
  'laundry-goats': { title: 'Çamaşırcı Keçiler', say: 'Çamaşırcı Keçiler! Mee!', skill: 'Desene göre ayırma: çizgili, benekli, yıldızlı ve kareli' },
  'excuse-me-olga': { title: 'Pardon Olga', say: 'Pardon Olga!', skill: 'Dinleme: hangi eşya nasıl ses çıkarır, ince ve kalın sesler' },
  'soggy-dog': { title: 'Sırılsıklam Köpek', say: 'Sırılsıklam Köpek!', skill: 'Neden-sonuç sırası: önce tohum, sonra su, sonra güneş' },
  'gulp': { title: 'Lıkır Lıkır!', say: 'Lıkır Lıkır!', skill: 'Önce, sonra, en son: adımları doğru sıraya koyma' },
  'button-up': { title: 'Düğmeleri İlikle!', say: 'Düğmeleri İlikle!', skill: 'İki resmi karşılaştırma ve ayrıntıları fark etme' },
  'boom-boom-squeak': { title: 'Bum Bum Vik', say: 'Bum Bum Vik!', skill: 'Tekrarlayan ritmi duyma, görme ve sürdürme' },
  'baby-house': { title: 'Bebek Ev', say: 'Bebek Ev!', skill: 'Yüz ifadesini okuma ve neyin iyi geleceğini seçme' },
  'wobbly-phone': { title: 'Sallanan Telefon', say: 'Sallanan Telefon!', skill: 'Dalga, zikzak ve döngü çizme' },
  'flat-flop': { title: 'Saklanan Balık', say: 'Saklanan Balık!', skill: 'Özgürce boyama ve desenle şekil gizleme' },
  'puffer-seesaw': { title: 'Şişen Tahterevalli', say: 'Şişen Tahterevalli!', skill: 'Büyük, küçük, aynı: boyutları karşılaştırma ve sıralama' },
  'bathtub-moose': { title: 'Küvetteki Geyik', say: 'Küvetteki Geyik!', skill: 'Yüzme, batma, yüksek ve alçak' },
  'jammy-kisses': { title: 'Reçelli Öpücük', say: 'Reçelli Öpücük!', skill: 'Adil paylaşma: herkese eşit verme ve kimde hiç olmadığını fark etme' },
  'in-you-go': { title: 'Hop İçeri!', say: 'Hop içeri!', skill: 'Nerede: içinde, üstünde, dışarıda; önce büyük, sonra küçük' },
  'squelch': { title: 'Vıcık Vıcık!', say: 'Vıcık vıcık!', skill: 'Yavaş ve hızlı: nazikçe çekmek, zamanında durmak ve sonunda coşmak' },
  'scribble-legs': { title: 'Bacaklı Karalama', say: 'Bacaklı Karalama! Sen çizerken Oskar donar!', skill: 'Aynı resimde sırayla: başkasının başladığını tamamlama, sonra sırayı ona bırakma' },
};

export function gameInfo(game, lang) {
  if (lang !== 'tr' || !GAMES_TR[game.id]) return game;
  return { ...game, ...GAMES_TR[game.id] };
}

// Exact static English -> Turkish spoken line dictionary (all 24 games + shell + kit).
export const STATIC_TR = {
  // Menu, shell, kit
  'Tipi-tooo!': 'Tipi-tooo!',
  'Up in the sky!': 'Yukarı, gökyüzüne!',
  'Into the forest!': 'Ormanın derinliklerine!',
  'Down on the farm!': 'Çiftliğe inelim!',
  'Into town!': 'Kasabaya gidelim!',
  'Splash! The sea!': 'Şap şup! Denize!',
  'Tipi-tooo! You got a sticker!': 'Tipi-tooo! Bir çıkartma kazandın!',
  'Tipi-tooo! What a team!': 'Tipi-tooo! Harika bir takımız!',
  'Tipi-tooo! That was great!': 'Tipi-tooo! Çok güzel oldu!',
  'You did it!': 'Başardın!',
  'Hooray!': 'Yaşasın!',
  'That was fun!': 'Çok eğlenceliydi!',
  'Look at that!': 'Şuna bak!',
  'Wonderful!': 'Harika!',
  'Yes! You helped!': 'Evet! Yardım ettin!',
  'Tipi-too! Great work!': 'Tipi-tooo! Süper iş!',

  // baby-house
  "A baby house! It's hungry. Feed it!": 'Minik bir ev! Acıkmış. Onu besle!',
  'It wants the duck. Give it!': 'Ördeği istiyor. Haydi ver!',
  'It wants a toy. Give it one!': 'Bir oyuncak istiyor. Ona bir tane ver!',
  'Look at that face. What does it need?': 'Yüzüne bak. Neye ihtiyacı var?',
  "Oh dear! What's the matter now?": 'Eyvah! Şimdi nesi var?',
  "Look closely at its face. What's the matter?": 'Yüzüne iyice bak. Nesi var?',
  'Nobody lives in there. Who could move in?': 'İçeride kimse yaşamıyor. Kim taşınabilir?',
  "What's giggling in there? Tap it!": 'İçeride kim kıkırdıyor? Dokun ona!',
  "He's stuck! Give him a push!": 'Sıkışmış! Hadi biraz ittir!',
  "Tap a window! Who's in there?": 'Bir pencereye dokun! İçeride kim var?',
  "It was hungry. Now it's full!": 'Acıkmıştı. Şimdi doydu!',
  "It was cold. Now it's cosy!": 'Üşüyordu. Şimdi sıcacık!',
  "It was sore. Now it's better!": 'Canı acıyordu. Şimdi iyileşti!',
  "It was sleepy. Now it's wide awake!": 'Uykusu vardı. Şimdi cin gibi!',
  "It was scared. It's only the postman!": 'Korkmuştu. Meğer sadece postacıymış!',
  "It was lonely. Now it's a home!": 'Yalnızdı. Şimdi gerçek bir yuva oldu!',
  'It grew a floor!': 'Bir kat daha büyüdü!',
  'Taller than the grannies!': 'Ninelerden bile uzun!',
  'It dropped it! On purpose!': 'Bilerek düşürdü!',
  'Again! Again!': 'Bir daha! Bir daha!',
  'From even higher!': 'Daha da yüksekten!',
  'Cheeky house!': 'Yaramaz ev!',
  'Look out below!': 'Aşağıdakiler dikkat!',
  'Nice hug! But something still hurts.': 'Güzel sarılma! Ama bir yeri hâlâ acıyor.',
  'Nice hug! But look...': 'Güzel sarılma! Ama bak...',
  "It's shivering. Brr, brr, brr!": 'Titriyor. Brrr, brrr, brrr!',
  'It keeps looking up at that bump.': 'Hep yukarıdaki o şişliğe bakıyor.',
  'Its eyes keep falling shut.': 'Gözleri hep kapanıyor.',
  "It's hiding. It can't see who's there.": 'Saklanıyor. Orada kim olduğunu göremiyor.',
  'Look where its eyes are looking.': 'Gözlerinin nereye baktığına bak.',
  "That's nice. But it isn't somebody.": 'Bu çok güzel. Ama biri değil.',
  'Mrs Slug has no house!': 'Sümüklüböcek Hanım’ın evi yok!',
  'That dog has no house!': 'O köpeğin evi yok!',
  'Babies! Babies everywhere!': 'Bebekler! Her yer bebek!',
  'What a long, long dog!': 'Ne kadar uzun bir köpek!',
  'Oh no. Now they ALL do it!': 'Eyvah! Şimdi hepsi aynısını yapıyor!',

  // bathtub-moose
  'Pull the moon! The sea comes too!': 'Ay’ı çek! Deniz de geliyor!',
  "Knock knock! Who's down at the bottom?": 'Tak tak! Dipte kim var?',
  "Too tall! Let's go under!": 'Çok yüksek! Altından geçelim!',
  'Stuck on the sand! Pull the sea up!': 'Kuma oturduk! Denizi yukarı çek!',
  'All aboard! Pull us up to the moon!': 'Herkes bindi! Bizi Ay’a kadar çek!',
  "Stuck! What's he tied to? Down we go!": 'Takıldı! Neye bağlı? Aşağı inelim!',
  'Pull it out! Pull the moon up!': 'Çek çıkar! Ay’ı yukarı çek!',
  'Uh-oh... Here it comes! Pull, pull!': 'Eyvah... Geliyor! Çek, çek!',
  'Tickle his chin! Pull him down!': 'Çenesini gıdıkla! Aşağı çek!',
  'The sea did just what you did!': 'Deniz senin yaptığını yaptı!',
  'The bus is full! Off we go!': 'Otobüs doldu! Haydi gidiyoruz!',
  'Not too high, not too low. Perfect!': 'Ne çok yüksek, ne çok alçak. Tam oldu!',
  'A plug! The sea has a PLUG!': 'Bir tıpa! Denizin tıpasını bulduk!',
  'Midnight picnic on the moon!': 'Ay’da gece yarısı pikniği!',
  'His ear got wet! And he LIKES it!': 'Kulağı ıslandı! Üstelik çok sevdi!',
  'Up, up, up!': 'Yukarı, yukarı, yukarı!',
  'Down, down, down!': 'Aşağı, aşağı, aşağı!',
  'Up a bit!': 'Biraz yukarı!',
  'Down a bit!': 'Biraz aşağı!',
  'Careful with that cake!': 'O pastaya dikkat!',
  'Shh! Passengers first!': 'Şşt! Önce yolcular!',
  'Everybody duck!': 'Herkes eğilsin!',
  'Wheee! Storm in a bathtub!': 'Vuu! Küvette fırtına!',
  'Plonk! Hold on to your hat!': 'Pat! Şapkanı sıkı tut!',

  // boom-boom-squeak
  "Shhh! Hugo's asleep. Give him a step!": 'Şşt! Hugo uyuyor. Ona bir basamak koy!',
  'Listen! What comes next?': 'Dinle! Sırada ne var?',
  'Holes in the middle! What fits?': 'Ortada boşluk var! Hangisi uyar?',
  'Still asleep!': 'Hâlâ uyuyor!',
  'On the beat!': 'Tam ritimde!',
  'No wet toes!': 'Ayaklar kuru!',
  'A sleepy giraffe!': 'Uykulu bir zürafa!',
  'Look, a crocodile!': 'Bak, bir timsah!',
  'A curly sheep!': 'Kıvırcık bir koyun!',
  'Shhh, a penguin!': 'Şşt, bir penguen!',
  "Who's that?": 'O da kim?',
  'Oh! Hello, mouse!': 'Aa! Merhaba fare!',
  'Back he goes!': 'Geri dönüyor!',
  'Whoops, Hugo!': 'Hop, Hugo!',
  'Same as here!': 'Buradakiyle aynı!',
  'Now you make the beat! Pick any!': 'Şimdi ritmi sen yap! İstediğini seç!',
  "It's your beat! Tap along!": 'Bu senin ritmin! Dokunarak eşlik et!',
  'One last step! How will they get in?': 'Son bir adım! İçeri nasıl girecekler?',
  'All in one bed!': 'Hepsi tek yatakta!',
  'Night night! Now turn off the light.': 'İyi geceler! Şimdi ışığı kapat.',
  'Shhh. Night night!': 'Şşt. İyi geceler!',
  'Boom!': 'Bum!',
  'Squeak!': 'Vik!',
  'Boing!': 'Zıp!',
  'Splosh!': 'Şap!',
  'Parp!': 'Pırt!',

  // button-up
  'Psst! Our secret again! Dress the guinea pigs!': 'Pışt! Yine sırrımız! Kobayları giydir!',
  'Look closely! Which one is in the dream?': 'İyice bak! Rüyadaki hangisi?',
  "The rooster! Watch the bubbles. Find what's inside!": 'Horoz! Baloncuklara bak. İçindekini bul!',
  'Button up! Poke the buttons!': 'Düğmeleri ilikle! Düğmelere dokun!',
  'Three buttons left! Poke them!': 'Üç düğme kaldı! Dokun onlara!',
  'Only two left! Poke them!': 'Sadece iki tane kaldı! Dokun onlara!',
  'One last button. Poke it!': 'Son bir düğme. Dokun ona!',
  'A nose! Poke it in!': 'Bir burun! İçeri it!',
  'Noses again! Poke them in!': 'Yine burunlar! İçeri it!',
  "They're peeking! Poke them in!": 'Gözetliyorlar! İçeri it!',
  'Look at them all! Poke them in!': 'Hepsine bak! İçeri it!',
  'Quick, another one!': 'Çabuk, bir tane daha!',
  'Hello, Pickle! Back in!': 'Merhaba Turşu! Haydi içeri!',
  'Shh, no peeking!': 'Şşt, gözetlemek yok!',
  "That's not a nose! That's a bottom!": 'O burun değil! O bir popo!',
  'The hat!': 'Şapka!',
  'Same as the dream!': 'Rüyadakiyle aynı!',
  "That's the one!": 'İşte bu!',
  'Boots! Stomp, stomp!': 'Çizmeler! Küt küt!',
  'Everybody in the coat!': 'Herkes paltonun içine!',
  "The rooster's asleep! No wonder nobody woke up!": 'Horoz uyuyor! Kimsenin uyanmaması normal!',
  'Where did that bun go?': 'O çörek nereye gitti?',
  'Four tickets? For one Mayor?': 'Dört bilet mi? Tek bir başkan için mi?',
  'The bakery is open!': 'Fırın açıldı!',
  'The trains are running!': 'Trenler yola çıktı!',
  'You matched all three!': 'Üçünü de eşleştirdin!',
  'You saw every little thing!': 'Her küçük ayrıntıyı gördün!',
  'The guinea pigs will wear it!': 'Kobaylar bunu giyecek!',
  'Look, that one is just like the dream!': 'Bak, şu tıpkı rüyadaki gibi!',
  'Uh-oh! Now they know!': 'Eyvah! Şimdi anladılar!',
  'The tallest grown-up in the world!': 'Dünyanın en uzun büyüğü!',
  'Dress them! Anything you like!': 'Onları giydir! Ne istersen!',
  'All four buttons! Button up!': 'Dört düğmenin hepsi! İlikle!',
  'Good morning, everybody!': 'Günaydın herkese!',
  'One more nose! Poke it!': 'Bir burun daha! Dokun ona!',
  'A snorkel? Blub, blub!': 'Şnorkel mi? Gluk gluk!',
  'A saucepan? Dong!': 'Tencere mi? Dang!',
  'A swim ring? Wheee!': 'Deniz simidi mi? Vuu!',
  'Skates? Come back!': 'Paten mi? Geri gel!',
  'One daisy! The dream has three.': 'Bir papatya! Rüyada üç tane var.',
  'Three daisies! The dream has one.': 'Üç papatya! Rüyada bir tane var.',
  'Spots! The dream has stripes.': 'Benekli! Rüyada çizgili var.',
  'Stripes! The dream has spots.': 'Çizgili! Rüyada benekli var.',
  'Long boots! The dream has short ones.': 'Uzun çizmeler! Rüyada kısası var.',
  'Short boots! The dream has long ones.': 'Kısa çizmeler! Rüyada uzunu var.',
  'A feather! The bubble had a pompom.': 'Bir tüy! Baloncukta ponpon vardı.',
  'A pompom! The bubble had a feather.': 'Bir ponpon! Baloncukta tüy vardı.',
  'Stars! The bubble had moons.': 'Yıldızlı! Baloncukta aylar vardı.',
  'Moons! The bubble had stars.': 'Aylı! Baloncukta yıldızlar vardı.',
  'Bows! The bubble had buckles.': 'Fiyonklu! Baloncukta tokalar vardı.',
  'Buckles! The bubble had bows.': 'Tokalı! Baloncukta fiyonklar vardı.',
  'Ooh, fancy! The dream has another one.': 'Oo, süslü! Rüyada başka bir tane var.',

  // cheeky-chipmunks
  "Rain again? Where's the sun? Poke, poke, poke!": 'Yine mi yağmur? Güneş nerede? Dokun, dokun, dokun!',
  'Is Nub... glowing? Uh-oh, rain! Poke, poke!': 'Nab... parlıyor mu? Eyvah, yağmur! Dokun, dokun!',
  "No sun anywhere! It's pouring! Poke, poke, poke!": 'Güneş hiçbir yerde yok! Bardaktan boşanıyor! Dokun, dokun!',
  "Shh, we know what's in there! Poke, poke!": 'Şşt, orada ne olduğunu biliyoruz! Dokun, dokun!',
  'Poor sun! Where could it be? Poke, poke!': 'Zavallı güneş! Nerede olabilir? Dokun, dokun!',
  "Don't tell Mr. Crumpet! Poke, poke, poke!": 'Bay Kıtır’a söyleme! Dokun, dokun, dokun!',
  'All full! Nub? Any room?': 'Hepsi doldu! Nab? Yer var mı?',
  'Who has what?': 'Kimde ne var?',
  'Oh! Watch the faces!': 'Oo! Yüzlere dikkat et!',
  "He wants a sip. Where's his cup?": 'Bir yudum istiyor. Fincanı nerede?',
  "He wants to toot. Where's his trumpet?": 'Öttürmek istiyor. Trompeti nerede?',
  "Cake time! Where's the cake?": 'Pasta zamanı! Pasta nerede?',
  "His head is cold. Where's his hat?": 'Başı üşüdü. Şapkası nerede?',
  'NOW he wants the umbrella! Where is it?': 'ŞİMDİ şemsiyeyi istiyor! Nerede?',
  "He's sleepy. Where's his pillow?": 'Uykusu geldi. Yastığı nerede?',
  "Ring ring! Where's his phone?": 'Zırrr! Telefonu nerede?',
  "One cold foot. Where's his boot?": 'Bir ayağı üşüdü. Çizmesi nerede?',
  'There it is!': 'İşte orada!',
  'You remembered!': 'Hatırladın!',
  'Straight from the cheek!': 'Doğruca yanaktan çıktı!',
  'Ptoo! Got it!': 'Püf! Yakaladık!',
  "NOW he's ready for rain!": 'ŞİMDİ yağmura hazır!',
  'What has Nub got in there?': 'Nab’ın yanağında ne var acaba?',
  "Nub's STILL not telling!": 'Nab HÂLÂ söylemiyor!',
  'You found them both!': 'İkisini de buldun!',
  'All three! You remembered!': 'Üçü de tamam! Hatırladın!',
  'They moved! You still knew!': 'Yer değiştirdiler! Yine de bildin!',
  'You found all four things!': 'Dört eşyayı da buldun!',
  'Oh no! Save the party!': 'Eyvah! Partiyi kurtar!',
  'Nub? What IS in that cheek? Poke it!': 'Nab? O yanakta NE var? Dokun ona!',
  'Again!': 'Bir daha!',
  "The SUN! It was in Nub's cheek!": 'GÜNEŞ! Nab’ın yanağındaymış!',
  'Nub was keeping it dry!': 'Nab onu kuru tutuyormuş!',
  "What's in the OTHER cheek?": 'ÖBÜR yanakta ne var?',
  'Nub! Was that the moon?': 'Nab! O Ay mıydı?',
  'Nub! Was that a rainbow?': 'Nab! O gökkuşağı mıydı?',
  'Nub! Was that a snowman?': 'Nab! O kardan adam mıydı?',
  'Nub! Was that a star?': 'Nab! O yıldız mıydı?',

  // excuse-me-olga
  "Puppy's ball squeaks. Find it!": 'Yavru köpeğin topu vikliyor. Bul onu!',
  "Rooster's clock rings. Find it!": 'Horozun saati çalıyor. Bul onu!',
  "Piggy's kettle whistles. Find it!": 'Domuzcuğun çaydanlığı ıslık çalıyor. Bul onu!',
  "Duck's bell goes ding-dong. Find it!": 'Ördeğin zili çın çın diyor. Bul onu!',
  "Cow's big bell sings low. Find it!": 'İneğin büyük çanı kalın çalıyor. Bul onu!',
  "Chick's tiny bell sings high. Find it!": 'Civcivin minik zili ince çalıyor. Bul onu!',
  'Press the key!': 'Anahtara bas!',
  'Press the key again!': 'Anahtara tekrar bas!',
  'Quick! Press the key!': 'Çabuk! Anahtara bas!',
  'Olga! Where is the key?': 'Olga! Anahtar nerede?',
  'Everybody push! Push, push, push!': 'Herkes itsin! İt, it, it!',
  'Poke her tummy! Make it go!': 'Karnına dokun! Hadi çalışsın!',
  'Helga! What have you got?': 'Helga! Sende ne var?',
  'Well! Excuse me, Olga!': 'Aaa! Pardon Olga!',
  'Olga! That was a big one!': 'Olga! Bu bayağı büyüktü!',
  'Such a tiny burp!': 'Ne minik bir geğirme!',
  'Listen to this one!': 'Bunu dinle!',
  'Push it up her neck!': 'Boynundan yukarı it!',
  'Olga! What else?': 'Olga! Başka ne var?',
  'What was that noise?': 'O ses neydi?',
  'Olga! Not again!': 'Olga! Yine mi!',
  'Hiccups! Listen again!': 'Hıçkırık! Tekrar dinle!',
  'A whole tractor!': 'Kocaman bir traktör!',
  'Olga! You gulped the key!': 'Olga! Anahtarı yuttun!',
  'Excuse me, Olga!': 'Pardon Olga!',
  'Helga! Is that the barn?': 'Helga! O ahır mı?',
  'Olga! Not the sun!': 'Olga! Güneşi değil!',
  'You heard every one!': 'Hepsini duydun!',
  'Low and high!': 'Kalın ve ince!',
  'Hiccups and all!': 'Hıçkırıklar bile durduramadı!',

  // flat-flop
  "It's Pinch's birthday! Paint Flop so he hides!": 'Kıskaç’ın doğum günü! Flop saklansın diye onu boya!',
  'Five little starfish! Paint them all!': 'Beş minik denizyıldızı! Hepsini boya!',
  "Here's Shush. Paint him, nose to tail!": 'İşte Şuş. Burnundan kuyruğuna kadar boya!',
  'Last guest: Tiny! He needs lots of paint!': 'Son misafir: Minik! Ona çok boya lazım!',
  'New paint! Every clam has some!': 'Yeni boya! Her istiridyede biraz var!',
  'He thinks nobody can see him!': 'Kimse onu görmüyor sanıyor!',
  'Four bits still show! Can you find them?': 'Dört parça hâlâ görünüyor! Bulabilir misin?',
  "Look, he's still showing there!": 'Bak, orada hâlâ görünüyor!',
  'Rub right over him!': 'Tam üstünden sür!',
  'Rub the starfish! They are ticklish!': 'Denizyıldızlarını boya! Çok gıdıklanıyorlar!',
  'Shhh! Pinch is coming!': 'Şşt! Kıskaç geliyor!',
  'Pinch again! Nobody move!': 'Yine Kıskaç! Kimse kıpırdamasın!',
  'Not yet, Pinch!': 'Daha değil, Kıskaç!',
  'Your picture swam away!': 'Resmin yüzüp gitti!',
  'You hid all five!': 'Beşini de gizledin!',
  'You even hid Shush!': 'Şuş’u bile gizledin!',
  'You hid a whale! A whole whale!': 'Kocaman bir balinayı gizledin!',
  'Oh! She loves your painting!': 'Oo! Resmine bayıldı!',
  'Ready? Touch the picture!': 'Hazır mısın? Resme dokun!',
  'SURPRISE!': 'SÜRPRİZ!',
  'Look, they all follow you!': 'Bak, hepsi seni takip ediyor!',
  'Wait. What are they making?': 'Dur. Ne yapıyorlar acaba?',
  "It's a GIANT Pinch!": 'DEV bir Kıskaç!',
  'A GIANT cupcake!': 'DEV bir kapkek!',
  "Hey! That's ME!": 'Hey! Bu BENİM!',
  'Pinch hung up your painting!': 'Kıskaç resmini duvara astı!',

  // gulp
  "The cat's up high! Snack in the glass!": 'Kedi çok yüksekte! Atıştırmalığı bardağa koy!',
  'The cat lives way up there!': 'Kedi ta yukarılarda yaşıyor!',
  'The cat is still way up high.': 'Kedi hâlâ çok yüksekte.',
  'A tiny door! Snack in the glass!': 'Minicik bir kapı! Atıştırmalığı bardağa koy!',
  'Who lives behind that tiny door?': 'O minik kapının ardında kim yaşıyor?',
  'That door is very, very small.': 'O kapı çok ama çok küçük.',
  'She keeps bouncing! Snack in the glass!': 'Durmadan zıplıyor! Atıştırmalığı bardağa koy!',
  'This frog never stops bouncing!': 'Bu kurbağa hiç durmadan zıplıyor!',
  "She won't stop. He has to bounce along!": 'Durmuyor. Onunla birlikte zıplaması lazım!',
  'Sticky jam! Snack in the glass!': 'Yapışkan reçel! Atıştırmalığı bardağa koy!',
  'Sticky jam! How can he cross?': 'Yapışkan reçel! Karşıya nasıl geçecek?',
  'The jam grabs his feet!': 'Reçel ayaklarını tutuyor!',
  'Three stops! What comes first?': 'Üç durak! Önce hangisi?',
  'Into the glass it goes!': 'Hoop bardağın içine!',
  'Hey! That pigeon mixed it up!': 'Hey! O güvercin her şeyi karıştırdı!',
  'Hey!': 'Hey!',
  'He swapped them! Poke that pigeon!': 'Yerlerini değiştirdi! O güvercine dokun!',
  "There's a pigeon in the glass!": 'Bardağın içinde güvercin var!',
  'You fixed it!': 'Düzelttin!',
  'Nice beard, Bernard!': 'Güzel sakal, Bernard!',
  'Are those pants?': 'Onlar don mu?',
  'Sorry, hippo!': 'Pardon, su aygırı!',
  'Parcel delivered!': 'Paket teslim edildi!',
  'Special delivery!': 'Özel teslimat!',
  'Everyone got their post!': 'Herkes postasını aldı!',
  'First, next, last. All done!': 'Önce, sonra, en son. Hepsi tamam!',
  'One more parcel. Who is it for?': 'Bir paket daha. Acaba kimin?',
  'Fill it up! Any way you like!': 'Doldur bakalım! İstediğin gibi!',
  'Ready? Give him a poke!': 'Hazır mısın? Ona dokun!',
  "He's FLYING!": 'UÇUYOR!',
  'Bernard can fly! And you mixed it.': 'Bernard uçabiliyor! Üstelik karışımı sen yaptın.',

  // honk-line
  'This is Gerda! Take her flying!': 'Bu Gerda! Onu uçur!',
  'Gerda lost her geese! Catch something flappy!': 'Gerda kazlarını kaybetti! Kanat çırpan bir şey yakala!',
  'It blows away! We need a longer line.': 'Uçup gidiyor! Daha uzun bir kuyruk lazım.',
  "An umbrella! Gerda thinks it's a goose.": 'Bir şemsiye! Gerda onu kaz sanıyor.',
  'A towel! Goose enough for Gerda.': 'Bir havlu! Gerda için yeterince kaz.',
  "A book! It flaps, so it's a goose.": 'Bir kitap! Çırpınıyor, demek ki kaz.',
  'An umbrella!': 'Bir şemsiye!',
  'A towel!': 'Bir havlu!',
  'A book!': 'Bir kitap!',
  'A sock!': 'Bir çorap!',
  'Spotty pants!': 'Benekli don!',
  'A kite!': 'Bir uçurtma!',
  'A fish!': 'Bir balık!',
  'That sock is cheeky. Chase it!': 'O çorap çok yaramaz. Yakala onu!',
  'Those pants are cheeky. Chase them!': 'O don çok yaramaz. Yakala onu!',
  "It's all puffed out. Now!": 'Yoruldu bile. Şimdi!',
  "They're all puffed out. Now!": 'Yoruldu bile. Şimdi!',
  "Something's stuck in there! Swish the line!": 'Orada bir şey sıkışmış! Kuyruğu salla!',
  'Maureen needs wind! Fly round and round her!': 'Morin’e rüzgâr lazım! Etrafında dön!',
  'Fly round the geese!': 'Kazların etrafında uç!',
  'You caught three! But who said moo?': 'Üç tane yakaladın! Ama kim möö dedi?',
  'Goose number four! Who keeps mooing?': 'Dördüncü kaz! Kim durmadan möölüyor?',
  'Goose number five! Did she say moonk?': 'Beşinci kaz! Az önce mövak mı dedi?',
  'She flaps backwards! Here are the geese!': 'Ters kanat çırpıyor! İşte kazlar geldi!',
  'A real honk! But who said moo?': 'Gerçek bir vak sesi! Ama kim möö dedi?',
  'A real honk! But who said that?': 'Gerçek bir vak sesi! Ama bunu kim dedi?',
  'Fly loops! Make everybody honk!': 'Halkalar çiz! Herkes vaklasın!',

  // laundry-goats
  'Meh is bored! Pull down some washing!': 'Mee sıkılmış! Biraz çamaşır çek!',
  'Stripy!': 'Çizgili!',
  'Spotty!': 'Benekli!',
  'Starry!': 'Yıldızlı!',
  'Checky!': 'Kareli!',
  'Look! A zebra!': 'Bak! Bir zebra!',
  'Look! A ladybird!': 'Bak! Bir uğurböceği!',
  'Ooh! The night sky!': 'Oo! Gece gökyüzü!',
  'Ha! A picnic blanket!': 'Ha! Piknik örtüsü!',
  'Here come Muh and Mih! Who wants what?': 'Muu ve Mii geliyor! Kim ne istiyor?',
  'Ha! Snatched it!': 'Ha! Kapıverdi!',
  'Look at the patterns!': 'Desenlere bak!',
  'All of them at once!': 'Hepsi birden!',
  'One long scarf! Two ends!': 'Uzun bir atkı! İki ucu var!',
  'Pull the pompom, and let go!': 'Ponponu çek ve bırak!',
  'That one is for Mih! Ends first!': 'O Mii için! Önce uçlar!',
  'Bonk! They swapped noses!': 'Güm! Burunları değişti!',
  'Yum! You made that coat!': 'Nefis! O kürkü sen yaptın!',
  'Three goats, three patterns!': 'Üç keçi, üç desen!',
  'You sorted all of it!': 'Hepsini ayırdın!',
  'Boing! What a tug!': 'Zıp! Ne çekişti ama!',
  'Bye bye, hens!': 'Güle güle tavuklar!',
  'So full! Give them a tap!': 'Çok doydular! Onlara dokun!',
  'They laid the washing!': 'Çamaşır yumurtladılar!',
  'Poor farmer! All plain!': 'Zavallı çiftçi! Her yer desensiz kaldı!',
  'Tap a goat for a hug!': 'Sarılmak için bir keçiye dokun!',
  'Meh LOVES it!': 'Mee buna bayıldı!',

  // llama-la-la
  'The egg needs a song! Pull the llamas!': 'Yumurtaya bir şarkı lazım! Lamaları çek!',
  'Up, up it goes!': 'Yukarı, yukarı çıkıyor!',
  'Down, down it goes!': 'Aşağı, aşağı iniyor!',
  'Up and over, a hill!': 'Yukarı sonra aşağı, bir tepe!',
  'Down and up, a slide!': 'Aşağı sonra yukarı, bir kaydırak!',
  'Flat as a pancake!': 'Krep gibi dümdüz!',
  'Up, down, up! Bumpy!': 'Yukarı, aşağı, yukarı! İnişli çıkışlı!',
  'Down, up, down! Bumpy!': 'Aşağı, yukarı, aşağı! İnişli çıkışlı!',
  'Pull the llamas to the bubbles!': 'Lamaları baloncuklara çek!',
  'An ear! Whose is that?': 'Bir kulak! Acaba kimin?',
  'One note is hiding. Pull and listen!': 'Bir nota saklanıyor. Çek ve dinle!',
  'Two notes are hiding. Pull and listen!': 'İki nota saklanıyor. Çek ve dinle!',
  "There's one! Listen again!": 'Biri burada! Tekrar dinle!',
  'There it is! You heard it!': 'İşte burada! Duydun!',
  'Hello!': 'Merhaba!',
  'Your turn! Make a silly song!': 'Sıra sende! Komik bir şarkı yap!',
  'Nearly! Lift the egg higher!': 'Az kaldı! Yumurtayı daha yukarı kaldır!',
  "Who's yawning? Pull one!": 'Kim esniyor? Birini çek!',
  'A baby llama! Pull its neck!': 'Bebek bir lama! Boynunu çek!',
  "It won't stop!": 'Hiç durmuyor!',
  'Where did it go?': 'Nereye gitti?',
  'Round the world, with a fish!': 'Dünyayı dolaştı, bir balıkla döndü!',
  'Round the world, with underpants!': 'Dünyayı dolaştı, bir donla döndü!',
  'Round the world, with a sleepy chick!': 'Dünyayı dolaştı, uykulu bir civcivle döndü!',
  'Round the world, with a penguin!': 'Dünyayı dolaştı, bir penguenle döndü!',
  'Round the world, with one sock!': 'Dünyayı dolaştı, tek çorapla döndü!',
  'Pull it to that fluffy tail!': 'O pofuduk kuyruğa çek!',
  'It licked its own tail!': 'Kendi kuyruğunu yaladı!',

  // popcorn-pony
  'A chick is stuck! Feed Dumpling some corn!': 'Bir civciv mahsur kalmış! Börek’e mısır ver!',
  'One kernel, one pop! Now two!': 'Bir tane, bir patlama! Şimdi iki!',
  'Two kernels, two pops!': 'İki tane, iki patlama!',
  'That chick is looking for snow!': 'O civciv kar arıyor!',
  'How many pops to that chick?': 'O civcive kaç patlama gerek?',
  "Wait ... there's one left in there!": 'Dur... içeride bir tane kalmış!',
  'Two chicks! Feed him, and you count!': 'İki civciv! Onu besle ve say!',
  'One more chick! How many more?': 'Bir civciv daha! Kaç tane daha?',
  'Both chicks are on board!': 'İki civciv de bindi!',
  'So high! This one needs two cobs!': 'Çok yüksek! Buna iki koçan lazım!',
  'More! How many more?': 'Daha! Kaç tane daha?',
  'Not there yet. How many more?': 'Henüz yetmedi. Kaç tane daha?',
  'He needs more pops! How many?': 'Daha fazla patlama lazım! Kaç tane?',
  'Nearly! Just one more pop!': 'Az kaldı! Sadece bir patlama daha!',
  'Whoosh! Right past the chick!': 'Vuu! Civcivi geçip gitti!',
  'Wheee! Too high! Down again!': 'Vuu! Çok yüksek! Aşağı inelim!',
  'Wheee! All the way to the roof!': 'Vuu! Ta çatıya kadar!',
  'Round he goes! And down again!': 'Döndü durdu! Yine aşağı!',
  "He's up on a cloud!": 'Bir bulutun üstünde!',
  'Ooh, the giant cob! Feed him!': 'Oo, dev mısır! Hadi besle!',
  'Is that ... snow?': 'Bu... kar mı?',
  "It's snowing popcorn! Pop it!": 'Patlamış mısır yağıyor! Patlat!',
  'The chicks have their snow!': 'Civcivler karına kavuştu!',
  'Whose ears are those?': 'O kulaklar kimin?',
  'Ta-daa!': 'Ta-daa!',

  // prickly-hug
  'Pop! Put the round piece back on Bubble!': 'Pat! Yuvarlak parçayı Balon’a geri koy!',
  'Three holes! Which piece fits where?': 'Üç delik! Hangi parça nereye uyar?',
  'Big holes! Two pieces make one picture.': 'Büyük delikler! İki parça bir resim olur.',
  'One more! A heart.': 'Bir tane daha! Bir kalp.',
  'All mended!': 'Hepsi onarıldı!',
  "That's half. What fills the rest?": 'Yarısı tamam. Gerisini ne doldurur?',
  'Circle!': 'Daire!',
  'Square!': 'Kare!',
  'Triangle!': 'Üçgen!',
  'Triangle, square. A house!': 'Üçgen, kare. Bir ev!',
  'Circle, stick. A lollipop!': 'Daire, çubuk. Bir lolipop!',
  'Half circle, square. A mushroom!': 'Yarım daire, kare. Bir mantar!',
  'Circle, triangle. A fish!': 'Daire, üçgen. Bir balık!',
  'Half circle, triangle. An ice cream!': 'Yarım daire, üçgen. Bir dondurma!',
  'Stick, square. A flag!': 'Çubuk, kare. Bir bayrak!',
  'This hole is round, like a ball.': 'Bu delik top gibi yuvarlak.',
  'This hole has four corners.': 'Bu deliğin dört köşesi var.',
  'This hole has three points.': 'Bu deliğin üç ucu var.',
  'Look, the air still gets out!': 'Bak, hava hâlâ kaçıyor!',
  'Pim is so happy!': 'Pim çok mutlu!',
  "Uh-oh. Don't hug him!": 'Eyvah. Ona sarılma!',
  "Shout it: don't hug him!": 'Bağır: ona sarılma!',
  'Phew. You stopped him!': 'Oh be. Onu durdurdun!',
  'You stopped him!': 'Onu durdurdun!',
  'Wait, Pim!': 'Bekle, Pim!',
  "Let's build Pim a soft coat!": 'Pim’e yumuşacık bir palto yapalım!',
  'Boing! Try it on the prickles that wiggle.': 'Zıp! Kıpırdayan dikenlerde dene.',
  'So puffy!': 'Ne pofuduk!',
  'Snug!': 'Sıcacık!',
  'One more piece!': 'Bir parça daha!',
  'Not one prickle left!': 'Tek bir diken kalmadı!',
  'Now take Pim to Bubble.': 'Şimdi Pim’i Balon’a götür.',
  'It worked. A proper hug.': 'Oldu işte. Gerçek bir sarılma.',
  'Tap your patches. They glow!': 'Yamalarına dokun. Parlıyorlar!',

  // puffer-seesaw
  'Poff is too small! Press him and hold!': 'Pof çok küçük! Üstüne basılı tut!',
  'Keep your finger on him!': 'Parmağını üstünde tut!',
  'The same size! Now push, and let go!': 'Aynı boyda! Şimdi it ve bırak!',
  'The same size!': 'Aynı boyda!',
  "Look, it's level!": 'Bak, tam dengede!',
  'Now they can play!': 'Artık oynayabilirler!',
  'Still smaller. Give him more!': 'Hâlâ daha küçük. Biraz daha şişir!',
  'A little bigger!': 'Biraz daha büyük!',
  'One more sip!': 'Bir yudum daha!',
  'Now! Let go!': 'Şimdi! Bırak!',
  'Fill the bubble!': 'Baloncuğu doldur!',
  'Just right! You saw that by yourself!': 'Tam oldu! Kendi gözünle bildin!',
  'Ooh, those two are nearly the same!': 'Oo, bu ikisi neredeyse aynı!',
  'Nobody is as big as Whale!': 'Kimse Balina kadar büyük değil!',
  'As big as Whale? Hold!': 'Balina kadar büyük mü? Basılı tut!',
  'As big as a WHALE!': 'Kocaman bir BALİNA kadar!',
  'Everybody on! Push!': 'Herkes binsin! İt!',
  "Now they're ALL too heavy! One last sip!": 'Şimdi HEPSİ çok ağır! Son bir yudum!',
  'As big as EVERYBODY!': 'HERKES kadar büyük!',
  "There's a WHALE in the bubble!": 'Baloncuğun içinde BALİNA var!',
  'Wait for Poff! Press, and let go!': 'Pof’u bekle! Bas ve bırak!',
  'The smallest one sits highest of all!': 'En küçük olan en tepede oturuyor!',
  'Pop the bubble!': 'Baloncuğu patlat!',
  'Poff can do it all by himself!': 'Pof kendi başına yapabiliyor!',

  // shadow-sneeze
  'Sorry! Sorry!': 'Pardon! Pardon!',
  'Sorry.': 'Pardon.',
  'Stick the shadow back on!': 'Gölgeyi yerine yapıştır!',
  'Boop his nose!': 'Burnuna dokun!',
  'Uh-oh! Whose shadow is whose?': 'Eyvah! Kimin gölgesi kimin?',
  'Brrr! They all look the same. Look closely!': 'Brrr! Hepsi aynı görünüyor. İyice bak!',
  'Magnus needs his great big shadow!': 'Magnus’a kocaman gölgesi lazım!',
  'One shadow left! But whose is it?': 'Bir gölge kaldı! Ama kimin?',
  "It's YOUR shadow!": 'Bu SENİN gölgen!',
  'Go and tickle everybody!': 'Haydi herkesi gıdıkla!',
  'Hold on tight! Press and hold!': 'Sıkı tutun! Basılı tut!',
  'Give Magnus a pat!': 'Magnus’u sev!',
  'Every shadow stayed on!': 'Bütün gölgeler yerinde kaldı!',
  'Look for the long, long eyes!': 'Uzun uzun gözleri ara!',
  'Look for the big round eyes!': 'Büyük yuvarlak gözleri ara!',
  'Look for the flat tail!': 'Yassı kuyruğu ara!',
  'Look for the wide beak!': 'Ördeğin yassı ağzını ara!',
  'Look for the fluffy tail!': 'Pofuduk kuyruğu ara!',
  'Look for the spiky back!': 'Dikenli sırtı ara!',
  'It fits!': 'Tam uydu!',
  'You sorted out the muddle!': 'Karışıklığı çözdün!',
  'You spotted the difference!': 'Farkı hemen gördün!',
  'BOOM! Magnus is back!': 'BUM! Magnus geri döndü!',
  'Even the giant one!': 'Kocaman olan bile!',

  // soggy-dog
  'Dunk Waffle the dog in the pond!': 'Köpek Vafıl’ı gölete batır!',
  'Roll Waffle in seeds, then find the worm!': 'Vafıl’ı tohumlara yuvarla, sonra solucanı bul!',
  "Now they're thirsty!": 'Şimdi susadılar!',
  'One more plant! What goes in first?': 'Bir bitki daha! Önce ne konur?',
  'Open beaks! What do they need?': 'Gagalar açıldı! Neye ihtiyaçları var?',
  "Brrr, it's cold! Roll Waffle in the sunshine!": 'Brrr, çok soğuk! Vafıl’ı güneşe yuvarla!',
  'The baby bees need flowers. Lots of flowers!': 'Bebek arılara çiçek lazım. Bir sürü çiçek!',
  'Shivery little buds! What now?': 'Minik tomurcuklar üşüyor! Şimdi ne lazım?',
  'Seeds first!': 'Önce tohumlar!',
  'Now some water!': 'Şimdi biraz su!',
  'Now some sunshine!': 'Şimdi biraz güneş!',
  'Shhh. Tickle the flowers awake!': 'Şşt. Çiçekleri gıdıklayıp uyandır!',
  "He's a garden! Pick him up!": 'Koca bir bahçe oldu! Onu kaldır!',
  'Over here, Waffle!': 'Buraya, Vafıl!',
  'Seeds, water, sunshine!': 'Tohum, su, güneş!',
  "Shhh. He's asleep!": 'Şşt. Uyuyor!',
  'Look what Waffle shook out!': 'Vafıl’ın silkelediklerine bak!',
  "Oh! There's my sock!": 'Aa! İşte çorabım!',
  "So THAT'S where it was!": 'Demek ORADAYMIŞ!',
  'How did that get in there?': 'O oraya nasıl girmiş?',
  'Snail is much too hot!': 'Salyangoz çok sıcaklamış!',
  "Piglet can't see over the fence!": 'Domuzcuk çitin üstünden göremiyor!',
  'They have a door, but no house!': 'Kapıları var ama evleri yok!',
  'Sheep lost her wool. So cold!': 'Koyun yününü kaybetti. Çok üşüyor!',
  'Frog has no trumpet!': 'Kurbağanın trompeti yok!',
  "Mouse can't find a bed!": 'Fare yatak bulamıyor!',
  'You made cool shade!': 'Serin bir gölge yaptın!',
  'You found Piglet a friend!': 'Domuzcuğa bir arkadaş buldun!',
  'You grew them a house!': 'Onlara bir ev büyüttün!',
  'You made Sheep fluffy again!': 'Koyunu yeniden pofuduk yaptın!',
  'You grew a trumpet!': 'Bir trompet büyüttün!',
  'You grew Mouse a bed!': 'Fareye bir yatak büyüttün!',

  // stretchy-weasel
  "Pull Wilf's nose!": 'Vilf’in burnunu çek!',
  "Wilf, you're a bridge!": 'Vilf, köprü oldun!',
  'Big stumps in the way! Go around!': 'Yolda büyük kütükler var! Etrafından dolan!',
  'Two friends on islands! Pick up both!': 'Adalarda iki arkadaş! İkisini de al!',
  'Wiggle through the reeds to the door!': 'Sazların arasından kıvrılarak kapıya git!',
  'Dead end! Slide back!': 'Çıkmaz yol! Geri kay!',
  'Toad says: the other way!': 'Kurbağa diyor ki: diğer taraftan!',
  'Follow the ripples!': 'Dalgaları takip et!',
  'His bottom woke up!': 'Poposu uyandı!',
  'And a pillow too!': 'Bir de yastık!',
  'And the whole bed!': 'Ve bütün yatak!',
  "There's a toad in the bed!": 'Yatakta kurbağa var!',
  'They want to slide! Pull Wilf down!': 'Kaymak istiyorlar! Vilf’i aşağı çek!',
  'Wheee! Down your slide!': 'Vuu! Kaydırağından aşağı!',
  "Bottom's still asleep! One more pull!": 'Poposu hâlâ uyuyor! Bir kez daha çek!',
  'Cannonball!': 'Gülle gibi!',
  'Look, flowers! Tap, tap!': 'Bak, çiçekler! Dokun, dokun!',
  'Just the right size, at last!': 'Sonunda tam boyunda!',
  'You made a loop-the-loop!': 'Kocaman bir döngü yaptın!',
  'Round and round he went!': 'Döne döne gitti!',
  'You made a wiggly road!': 'Kıvrımlı bir yol yaptın!',
  "That's one long weasel!": 'Ne uzun bir gelincik!',
  'Straight to the door!': 'Doğruca kapıya!',
  'You built a weasel bridge!': 'Gelincik köprüsü kurdun!',

  // wheres-granny
  'Granny is hiding. Tickle until somebody giggles!': 'Ninem saklanıyor. Biri kıkırdayana kadar gıdıkla!',
  'One of these rocks is only pretending!': 'Bu taşlardan biri rol yapıyor!',
  'One mushroom is pretending too!': 'Bir mantar da rol yapıyor!',
  'Ooh! One bush has toes!': 'Oo! Bir çalının ayak parmakları var!',
  'Ooh! One little tree has toes!': 'Oo! Küçük bir ağacın ayak parmakları var!',
  'It ran away! Where is it now?': 'Kaçıp gitti! Şimdi nerede?',
  "Look who's next to Bramble!": 'Böğürtlen’in yanında kim var, bak!',
  'Where can Granny be? Look at her picture!': 'Ninem nerede olabilir? Resmine bak!',
  'Tickle Granny! Make everybody bounce!': 'Ninemi gıdıkla! Herkes zıplasın!',
  'You found all three!': 'Üçünü de buldun!',
  'You looked so closely!': 'Ne dikkatli baktın!',
  'It could not trick you!': 'Seni kandıramadı!',
  "Shhh! Don't tell Bramble!": 'Şşt! Böğürtlen’e söyleme!',
  "She didn't see. Phew!": 'Görmedi. Oh be!',
  'That rock sniffed!': 'O taş burnunu çekti!',
  'Is the hill breathing?': 'Tepe nefes mi alıyor?',
  'The hill has an eye!': 'Tepenin gözü var!',
  'The whole HILL was Granny!': 'Koca TEPE ninemmiş!',
  'Look! That hill has feet!': 'Bak! O tepenin ayakları var!',
  'My turn to count! One... two... three... four... five!': 'Sayma sırası bende! Bir... iki... üç... dört... beş!',
  'Psst! Where are they? Tickle them!': 'Pışt! Neredeler? Gıdıkla onları!',
  'Psst! Is that hill... Grandpa?': 'Pışt! O tepe... Dedem mi?',
  'Who was THAT?': 'O da KİMDİ?',
  'Not in here!': 'Burada değil!',
  'Not under this leaf!': 'Bu yaprağın altında değil!',
  'Not in my hat!': 'Şapkamda değil!',
  'Not in this shell!': 'Bu kabukta değil!',
  "A stag? That's not Granny!": 'Geyik mi? O ninem değil!',
  "A rabbit? That's not Granny!": 'Tavşan mı? O ninem değil!',
  "A fox? That's not Granny!": 'Tilki mi? O ninem değil!',
  "A pangolin? That's not Granny!": 'Pangolin mi? O ninem değil!',
  "A tortoise? That's not Granny!": 'Kaplumbağa mı? O ninem değil!',
  "A mole? That's not Granny!": 'Köstebek mi? O ninem değil!',
  "A bear? That's not Granny!": 'Ayı mı? O ninem değil!',
  "A stick insect? That's not Granny!": 'Dal böceği mi? O ninem değil!',
  "Grandpa? That's not Granny!": 'Dedem mi? O ninem değil!',
  'I looked everywhere!': 'Her yere baktım!',
  'Hm?': 'Hım?',
  'GRANNY!': 'NİNEM!',
  'You found ME!': 'BENİ buldun!',

  // wobbly-phone
  'Ring ring! Take the phone to Jelly!': 'Zırrr! Telefonu Jöle’ye götür!',
  'Snip went zigzag! Take him the phone!': 'Kırt zikzak çizdi! Telefonu ona götür!',
  'Twirl went loopy! Take her the phone!': 'Fırfır döngü çizdi! Telefonu ona götür!',
  'Now draw your OWN wobbly line!': 'Şimdi KENDİ sallanan çizgini çiz!',
  'Jelly wants a wave!': 'Jöle dalga istiyor!',
  'Snip wants a zigzag!': 'Kırt zikzak istiyor!',
  'Twirl wants a loop!': 'Fırfır döngü istiyor!',
  'Zig!': 'Zik!',
  'Zag!': 'Zak!',
  'Loop!': 'Döngü!',
  'Hello-o-o!': 'Alooo!',
  'Now a zigzag one!': 'Şimdi zikzaklı olsun!',
  'Now zig AND zag!': 'Şimdi hem zik hem zak!',
  'Now a loopy one!': 'Şimdi döngülü olsun!',
  'Follow the bubbles!': 'Baloncukları takip et!',
  'A banana?': 'Bir muz mu?',
  'A teapot?': 'Bir çaydanlık mı?',
  'Some cheese?': 'Biraz peynir mi?',
  'A carrot?': 'Bir havuç mu?',
  'A pillow?': 'Bir yastık mı?',
  'Some soap?': 'Biraz sabun mu?',
  'A spoon?': 'Bir kaşık mı?',
  'Umbrella?': 'Şemsiye mi?',
  'Spaghetti?': 'Spagetti mi?',
  'A scarf?': 'Bir atkı mı?',
  'Three happy friends!': 'Üç mutlu arkadaş!',
  'All tangled! Take Ding round and round!': 'Hepsi dolaşmış! Çın’ı döne döne götür!',
  'I know! Skipping!': 'Buldum! İp atlayalım!',
  'Turn the rope! Big circles!': 'İpi çevir! Büyük daireler!',
  'Eight wellies! Turn!': 'Sekiz çizme! Çevir!',
  'THREE!': 'ÜÇ!',
  "Who's THAT?": 'O da KİM?',
  'Ring ring! Answer it!': 'Zırrr! Haydi aç!',
  'Loopy AND wavy!': 'Hem döngülü hem dalgalı!',
  'Loopy AND crinkly!': 'Hem döngülü hem zikzaklı!',
  'One loop! So dizzy!': 'Bir döngü! Başım döndü!',
  'Two loops! So dizzy!': 'İki döngü! Başım döndü!',
  'So many loops! So dizzy!': 'Bir sürü döngü! Başım döndü!',
  'What a wobbly hello!': 'Ne sallantılı bir alo!',
  "He's all wavy!": 'Baştan aşağı dalgalı!',
  "She's all wavy!": 'Baştan aşağı dalgalı!',
  'Zigzag! All crinkled!': 'Zikzak! Kırış kırış!',
  'Hic! Hic! Hiccup hello!': 'Hık! Hık! Hıçkırıklı alo!',
  'One big bump!': 'Kocaman bir tepecik!',

  // yarn-yak
  "Two eyes, no body! Pull Mup's yarn!": 'İki göz var, gövde yok! Mup’un ipini çek!',
  'Pull the yarn to the next star!': 'İpi sıradaki yıldıza çek!',
  'Now you find the next number!': 'Şimdi sıradaki sayıyı sen bul!',
  'Big eyes! Pull the yarn to one!': 'Kocaman gözler! İpi bire çek!',
  'Mup is too light! Off she goes!': 'Mup çok hafifledi! Uçup gidiyor!',
  'And back to one!': 'Ve tekrar bire!',
  'Now home to one!': 'Şimdi eve, bire!',
  'Close the loop! Back to one!': 'Halkayı kapat! Tekrar bire!',
  'Who is it? Who is it?': 'Kim acaba? Kim acaba?',
  'I think I know who!': 'Kim olduğunu bildim galiba!',
  'Whose beak is that?': 'O gaga kimin?',
  'Whose smile is that?': 'O gülüş kimin?',
  'Whose nose is that?': 'O burun kimin?',
  'Ooh, two of them!': 'Oo, iki taneler!',
  'A duck!': 'Bir ördek!',
  'An owl!': 'Bir baykuş!',
  'A frog!': 'Bir kurbağa!',
  'A fox! What a long tail!': 'Bir tilki! Ne uzun kuyruk!',
  'A mouse! What a long tail!': 'Bir fare! Ne uzun kuyruk!',
  'A monkey! What a long tail!': 'Bir maymun! Ne uzun kuyruk!',
  'Two bunnies!': 'İki tavşan!',
  'Two piglets!': 'İki domuzcuk!',
  'Two elephants!': 'İki fil!',
  'A giant cat!': 'Dev bir kedi!',
  'A giant bear!': 'Dev bir ayı!',
  'A dinosaur!': 'Bir dinozor!',
  'Spotty underpants!': 'Benekli don!',
  'Stripy underpants!': 'Çizgili don!',
  'Heart underpants!': 'Kalpli don!',
  'Banana underpants!': 'Muzlu don!',
  'Her eyes were always covered. Tap her!': 'Gözleri hep kapalıymış. Ona dokun!',
  'Brrr! Who can keep her warm?': 'Brrr! Onu kim sıcak tutabilir?',
  'A duck hat!': 'Ördek şapkası!',
  'An owl hat!': 'Baykuş şapkası!',
  'A frog hat!': 'Kurbağa şapkası!',
  'A fox scarf!': 'Tilki atkısı!',
  'A mouse scarf!': 'Fare atkısı!',
  'A monkey scarf!': 'Maymun atkısı!',
  'Bunny slippers!': 'Tavşan terlikleri!',
  'Piglet slippers!': 'Domuzcuk terlikleri!',
  'Elephant slippers!': 'Fil terlikleri!',
  'One big blanket left. Tap!': 'Kocaman bir battaniye kaldı. Dokun!',
  'You hung all those stars. Warm yak!': 'Bütün yıldızları astın. Sıcacık yak!',

  // jammy-kisses
  'Bruno kisses goodnight! Press a lamb!': 'Bruno iyi geceler öpücüğü veriyor! Kuzuya dokun!',
  'Bruno kisses goodnight! Press a kitten!': 'Bruno iyi geceler öpücüğü veriyor! Yavru kediye dokun!',
  'Bruno kisses goodnight! Press a bunny!': 'Bruno iyi geceler öpücüğü veriyor! Tavşana dokun!',
  'The other cheek too! One more each!': 'Öbür yanağa da! Herkese bir tane daha!',
  'Rooster has none yet! Two for him too!': 'Horozda hiç yok! Ona da iki tane!',
  'Calf has two already! Now the others!': 'Buzağıda iki tane var bile! Sıra ötekilerde!',
  'Foal has two already! Now the others!': 'Tayda iki tane var bile! Sıra ötekilerde!',
  'Puppy has two already! Now the others!': 'Yavru köpekte iki tane var bile! Sıra ötekilerde!',
  'Two of them have two! Who has none?': 'İkisinde iki tane var! Kimde hiç yok?',
  "They're only pretending! Who needs a kiss?": 'Uyuyor gibi yapıyorlar! Kime öpücük lazım?',
  'Wait! Somebody has none!': 'Dur! Birinde hiç yok!',
  'Look, no kisses at all!': 'Bak, hiç öpücüğü yok!',
  'Rooster has too many! Pull one off!': 'Horozda çok fazla var! Çek birini!',
  'All the animals have two. And Bruno?': "Hayvanların hepsinde iki tane var. Ya Bruno'da?",
  'And who has none now? YOU!': 'Peki şimdi kimde hiç yok? SENDE!',
  'One for you!': 'Bir tane sana!',
  'And one for you!': 'Bir tane de sana!',
  'Now you have two!': 'Sende iki oldu!',
  'You found the mouse!': 'Fareyi buldun!',
  'You found the duckling!': 'Ördek yavrusunu buldun!',
  'You found the kitten!': 'Yavru kediyi buldun!',
  "The jam's all gone!": 'Reçel bitti!',
  'One for Bruno!': "Bruno'ya bir tane!",
  'Bruno has two now!': "Artık Bruno'da da iki tane var!",
  'Now you have two! The same for everybody!': 'Artık sende de iki tane var! Herkese aynı!',
  'He LICKED it!': 'Yaladı!',
  'Good night! Everybody got the same.': 'İyi geceler! Herkes eşit aldı.',
  'All the lambs have two! Good night!': 'Kuzuların hepsinde iki tane var! İyi geceler!',
  'All the kittens have two! Good night!': 'Yavru kedilerin hepsinde iki tane var! İyi geceler!',
  'All the bunnies have two! Good night!': 'Tavşanların hepsinde iki tane var! İyi geceler!',
  'Everybody has two! Good night!': 'Herkeste iki tane var! İyi geceler!',
  'Nobody forgotten! Good night!': 'Kimse unutulmadı! İyi geceler!',

  // in-you-go
  'Pip is cold. In you go!': 'Pip üşüyor. Hop içeri!',
  'Pip is IN Auntie Pom!': "Pip, Pom Teyze'nin İÇİNDE!",
  'Knock knock! Where is Pip?': 'Tık tık! Pip nerede?',
  'Bo is cold too!': 'Bo da üşüyor!',
  'Pip is OUT!': 'Pip DIŞARIDA!',
  'Pip is in Bo, in Auntie Pom!': "Pip Bo'nun, Bo Pom Teyze'nin içinde!",
  "Hic! Knock on Auntie Pom's tummy!": "Hık! Pom Teyze'nin göbeğini tıklat!",
  'ON top! Too big for Pip!': "ÜSTÜNDE! Pip'e çok büyük!",
  'ON top! Too big for Bo!': "ÜSTÜNDE! Bo'ya çok büyük!",
  "Pip's tummy stays empty.": "Pip'in göbeği yine boş.",
  'Everybody into Auntie Pom! Who goes first?': "Herkes Pom Teyze'nin içine! Önce kim?",
  'So big! No more room!': 'Kocaman! Hiç yer kalmadı!',
  'Hic! Everybody OUT!': 'Hık! Herkes DIŞARI!',
  'The teapot has room! In you go!': 'Çaydanlıkta yer var! Hop içeri!',
  'The cactus has room! In you go!': 'Kaktüste yer var! Hop içeri!',
  'The elephant has room! In you go!': 'Filin içinde yer var! Hop içeri!',
  'Pip is in Bo, in the teapot, in Auntie Pom!': "Pip Bo'nun, Bo çaydanlığın, hepsi Pom Teyze'nin içinde!",
  'Pip is in Bo, in the cactus, in Auntie Pom!': "Pip Bo'nun, Bo kaktüsün, hepsi Pom Teyze'nin içinde!",
  'Pip is in Bo, in the elephant, in Auntie Pom!': "Pip Bo'nun, Bo filin, hepsi Pom Teyze'nin içinde!",
  'Everybody in! Nobody is cold!': 'Herkes içeride! Kimse üşümüyor!',
  'The snail is cold! In you go!': 'Salyangoz üşüyor! Hop içeri!',
  'The mouse is cold! In you go!': 'Fare üşüyor! Hop içeri!',
  'Pip gives the push! In you go!': 'Pip itiyor! Hop içeri!',
  "Pip's tummy isn't empty! We're all IN it!": "Pip'in göbeği boş değilmiş! Hepimiz İÇİNDEYMİŞİZ!",
  'Put the lid ON!': 'Kapağı ÜSTÜNE koy!',
  'Now everybody is IN!': 'Şimdi herkes İÇERİDE!',
  'Tok tok? Not again!': 'Tık tık? Yine mi!',

  // squelch
  'Stork is stuck! Pull slowly!': 'Leylek sıkıştı! Yavaş yavaş çek!',
  'Hare is stuck! Pull slowly!': 'Tavşan sıkıştı! Yavaş yavaş çek!',
  'Mud likes that! Flowers!': 'Çamur bunu sevdi! Çiçekler!',
  'Again! Pull slowly!': 'Bir daha! Yavaş yavaş çek!',
  'Look who came up too!': 'Aa, bak başka kim çıktı!',
  'Mud wants a boot too!': 'Çamur da çizme istiyor!',
  'A cup is not a boot!': 'Fincan çizme değil ki!',
  'A bucket is not a boot!': 'Kova çizme değil ki!',
  'An umbrella is not a boot!': 'Şemsiye çizme değil ki!',
  'A bell is not a boot!': 'Çan çizme değil ki!',
  'Huge boots! Pull slowly!': 'Kocaman çizmeler! Yavaş yavaş çek!',
  'Pull the hat! Who is it?': 'Şapkayı çek! Kim var orada?',
  'Everybody is stuck! Pull slowly!': 'Herkes sıkıştı! Yavaş yavaş çek!',
  'A hug! Stop a moment!': 'Sarıldı! Biraz dur!',
  'Bare feet! Pull slowly, the boots come too!': 'Yalın ayak! Yavaş çekince çizmeler de gelir!',
  'Boots for Mud! Bring them!': "Çamur'a çizme! Hadi götür!",
  'Those are boots! They fit!': 'İşte bunlar çizme! Tam oldu!',
  'Something is coming! Pull the lily!': 'Bir şey geliyor! Nilüferi çek!',
  'The puddle got UP!': 'Çamur ayağa KALKTI!',
  'Now stamp! As fast as you like!': 'Şimdi tepin! İstediğin kadar hızlı!',
  'Good night, Mud!': 'İyi geceler, Çamur!',
  'Squelch! The boot is out!': 'Vıcık! Çizme çıktı!',
  'Two huge boots, both out!': 'İki koca çizme, ikisi de çıktı!',
  'So many boots, all out!': 'Bir sürü çizme, hepsi çıktı!',
  'Whoosh, and everybody is out!': 'Hop, herkes dışarıda!',

  // scribble-legs
  'Draw something for Oskar!': "Oskar'a bir şey çiz!",
  "Look who's still here! Draw a friend!": 'Bak kim hâlâ burada! Bir arkadaş çiz!',
  'Ha! You caught him!': 'Ha! Yakaladın onu!',
  "Oskar's turn!": "Sıra Oskar'da!",
  "It's walking! Draw another one!": 'Yürüyor! Bir tane daha çiz!',
  'Your scribbles can swim!': 'Karalamaların yüzüyor!',
  'Silly legs! Draw him new ones!': 'Ne komik bacaklar! Ona yenilerini çiz!',
  'Now he can walk!': 'Artık yürüyebiliyor!',
  'His hair fell out! Draw him some more!': 'Saçı döküldü! Ona yeni saç çiz!',
  'Oskar loves that hair! Draw some more!': 'Oskar bu saça bayıldı! Biraz daha çiz!',
  'What fine hair!': 'Ne güzel saç!',
  "Look! They're all drawing!": 'Bak! Hepsi birden çiziyor!',
  'Wet feet! Draw the big bird some legs!': 'Ayakları ıslandı! Büyük kuşa bacak çiz!',
  'Still wet! Make them longer!': 'Hâlâ ıslak! Daha uzun çiz!',
  "Oskar's feet are dry!": "Oskar'ın ayakları kuru!",
  'Everybody march! Draw some more!': 'Hadi, herkes yürüsün! Biraz daha çiz!',
};

// --- Dynamic line translation helpers (used both at runtime and by the audio pregenerator) ---

const TR_NUM = { zero: 'sıfır', one: 'bir', two: 'iki', three: 'üç', four: 'dört', five: 'beş', six: 'altı', seven: 'yedi', eight: 'sekiz', nine: 'dokuz', ten: 'on' };
const capTr = s => s[0].toLocaleUpperCase('tr-TR') + s.slice(1);

// bathtub-moose
const MOOSE_WHO_DAT = { seal: 'foka', turtle: 'kaplumbağaya', 'a lobster': 'ıstakoza', 'an octopus': 'ahtapota', puffin: 'deniz papağanına', cat: 'kediye' };
const MOOSE_WHO_INDEF = { seal: 'bir fok', turtle: 'bir kaplumbağa', 'a lobster': 'bir ıstakoz', 'an octopus': 'bir ahtapot', puffin: 'bir deniz papağanı', cat: 'bir kedi' };
const MOOSE_WHO_NOM = { seal: 'fok', turtle: 'kaplumbağa', lobster: 'ıstakoz', octopus: 'ahtapot', puffin: 'deniz papağanı', cat: 'kedi' };
const MOOSE_TOY = { duck: 'Ördek', ball: 'Top', coconut: 'Hindistan cevizi', apple: 'Elma', anchor: 'Çapa', spoon: 'Kaşık', key: 'Anahtar', saucepan: 'Tencere' };
const MOOSE_GULL = { sock: 'çorabın', toothbrush: 'diş fırçasının', duck: 'ördeğin' };

// boom-boom-squeak
const BBS_WORD = { boom: 'Bum!', squeak: 'Vik!', boing: 'Zıp!', splosh: 'Şap!', parp: 'Pırt!' };

// button-up
const BU_WHO = { baker: 'Fırıncı', driver: 'Makinist', 'flower seller': 'Çiçekçi', 'band leader': 'Bando şefi' };
const BU_WHO_TOO = { baker: 'Fırıncı da', driver: 'Makinist de', 'flower seller': 'Çiçekçi de', 'band leader': 'Bando şefi de' };
const BU_WHO_LOWER = { baker: 'fırıncı', driver: 'makinist', 'flower seller': 'çiçekçi', 'band leader': 'bando şefi' };
const BU_NOISE = { quack: 'vakladı mı', mew: 'miyavladı mı', oink: 'homurdandı mı', hoot: 'huu dedi mi' };
const BU_NOISE_CAP = { quack: 'Vak mı', mew: 'Miyav mı', oink: 'Oink mı', hoot: 'Huu mu' };
const BU_KIDS_WAS = { ducklings: 'ördek yavrularıymış', kittens: 'kedi yavrularıymış', piglets: 'domuzcuklarmış', owlets: 'baykuş yavrularıymış' };
const BU_KIDS = { ducklings: 'ördek yavruları', kittens: 'kedi yavruları', piglets: 'domuzcuklar', owlets: 'baykuş yavruları' };

// cheeky-chipmunks
const CC_NOM = { cup: 'Fincan', trumpet: 'Trompet', cake: 'Pasta', hat: 'Şapka', umbrella: 'Şemsiye', pillow: 'Yastık', phone: 'Telefon', boot: 'Çizme' };
const CC_ACC = { cup: 'fincanı', trumpet: 'trompeti', cake: 'pastayı', hat: 'şapkayı', umbrella: 'şemsiyeyi', pillow: 'yastığı', phone: 'telefonu', boot: 'çizmeyi' };
const CC_GEN = { cup: 'fincanı', trumpet: 'trompeti', cake: 'pastası', hat: 'şapkası', umbrella: 'şemsiyesi', pillow: 'yastığı', phone: 'telefonu', boot: 'çizmesi' };
const CC_ABL = { cup: 'fincandan', trumpet: 'trompetten', cake: 'pastadan', hat: 'şapkadan', umbrella: 'şemsiyeden', pillow: 'yastıktan', phone: 'telefondan', boot: 'çizmeden' };
const CC_LOC = { cup: 'fincan üstünde', trumpet: 'trompet üstünde', cake: 'pasta üstünde', hat: 'şapka üstünde', umbrella: 'şemsiye üstünde', pillow: 'yastık üstünde', phone: 'telefon üstünde', boot: 'çizme üstünde' };
const CC_INDEF = { cup: 'fincan', trumpet: 'trompet', cake: 'pasta', hat: 'şapka', umbrella: 'şemsiye', pillow: 'yastık', phone: 'telefon', boot: 'çizme' };
const CC_LIKE = { cup: 'fincana', trumpet: 'trompete', cake: 'pastaya', hat: 'şapkaya', umbrella: 'şemsiyeye', pillow: 'yastığa', phone: 'telefona', boot: 'çizmeye' };

// excuse-me-olga
const OLGA_ACC = { ball: 'topu', clock: 'saati', kettle: 'çaydanlığı', 'bike bell': 'bisiklet zilini', 'big bell': 'büyük çanı', 'tiny bell': 'minik zili' };
const OLGA_OWN = {
  "Puppy's ball": 'Yavru köpeğin topu',
  "Rooster's clock": 'Horozun saati',
  "Piggy's kettle": 'Domuzcuğun çaydanlığı',
  "Duck's bike bell": 'Ördeğin bisiklet zili',
  "Cow's big bell": 'İneğin büyük çanı',
  "Chick's tiny bell": 'Civcivin minik zili',
};
const OLGA_OWN_ACC = {
  "Puppy's ball": 'Yavru köpeğin topunu',
  "Rooster's clock": 'Horozun saatini',
  "Piggy's kettle": 'Domuzcuğun çaydanlığını',
  "Duck's bike bell": 'Ördeğin bisiklet zilini',
  "Cow's big bell": 'İneğin büyük çanını',
  "Chick's tiny bell": 'Civcivin minik zilini',
};

// gulp
const GULP_WHO = { cat: 'kedi', mouse: 'fare', frog: 'kurbağa', badger: 'porsuk' };

// laundry-goats
const LG_PAT = { stripy: 'çizgili', spotty: 'benekli', starry: 'yıldızlı', checky: 'kareli' };
const LG_PLUR = { stripes: 'çizgiler', spots: 'benekler', stars: 'yıldızlar', checks: 'kareler' };
const LG_PLUR_DAT = { stripes: 'çizgilerle', spots: 'beneklerle', stars: 'yıldızlarla', checks: 'karelerle' };
const LG_PLUR_ACC = { stripes: 'çizgileri', spots: 'benekleri', stars: 'yıldızları', checks: 'kareleri' };
const LG_KIND = { sock: 'çorap', jumper: 'kazak', towel: 'havlu', shorts: 'şort', hat: 'şapka', pyjamas: 'pijama' };
const LG_DYE = { red: 'kırmızı', blue: 'mavi', green: 'yeşil', purple: 'mor', orange: 'turuncu', pink: 'pembe' };
const LG_GOAT = { Meh: 'Mee', Muh: 'Muu', Mih: 'Mii' };

// puffer-seesaw
const PS_NAME = { Shrimp: 'Karides', Crab: 'Yengeç', Turtle: 'Kaplumbağa', Penguin: 'Penguen', Octopus: 'Ahtapot', Whale: 'Balina' };

// shadow-sneeze
const SS_PUPPET = { rabbit: 'tavşan', dog: 'köpek', bird: 'kuş' };
const SS_ANIM = { heron: 'balıkçıl', duck: 'ördek', squirrel: 'sincap', boar: 'yaban domuzu', snail: 'salyangoz', beaver: 'kunduz', frog: 'kurbağa', bear: 'ayı' };
const SS_WAS = { heron: 'balıkçılmış', duck: 'ördekmiş', squirrel: 'sincapmış', boar: 'yaban domuzuymuş', snail: 'salyangozmuş', beaver: 'kunduzmuş', frog: 'kurbağaymış', bear: 'ayıymış' };
const SS_GEN = { heron: 'balıkçılın', duck: 'ördeğin', squirrel: 'sincabın', boar: 'yaban domuzunun', snail: 'salyangozun', beaver: 'kunduzun', frog: 'kurbağanın', bear: 'ayının' };
const SS_ACT = {
  wobbles: 'yalpalıyor', waddles: 'paytak paytak yürüyor', zips: 'vız diye koşturuyor',
  stomps: 'küt küt basıyor', creeps: 'yavaşça sürünüyor', slaps: 'kuyruk şaplatıyor',
  hops: 'zıplıyor', sneezes: 'hapşırıyor',
};

const TR_NUM_Q = { one: 'bir mi', two: 'iki mi', three: 'üç mü', four: 'dört mü', five: 'beş mi', six: 'altı mı', seven: 'yedi mi', eight: 'sekiz mi' };

// stretchy-weasel
const SW_PLUR = { mice: 'Fareler', beetles: 'Böcekler', rabbits: 'Tavşanlar' };
const SW_SING = { mouse: 'fare', beetle: 'böcek', rabbit: 'tavşan' };

export const BBS_AGAIN_TAIL = 'Şimdi aynısını tekrar yap!';

// Translates an English line to Turkish.
// Returns either a string, or an array of strings (played seamlessly in sequence for boom-boom-squeak beats).
export function translateSpeech(text, lang) {
  if (!text || lang !== 'tr') return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  if (STATIC_TR[trimmed]) return STATIC_TR[trimmed];

  // Check game.say titles directly
  for (const [id, meta] of Object.entries(GAMES_TR)) {
    if (trimmed === meta.say) return meta.say;
  }

  let m;

  // --- bathtub-moose ---
  if ((m = /^Look who's awake! Up, up to the (.+)!$/.exec(trimmed)) && MOOSE_WHO_DAT[m[1]]) {
    return `Bak kim uyanmış! Yukarı, ${MOOSE_WHO_DAT[m[1]]}!`;
  }
  if ((m = /^You emptied the sea and found (.+)!$/.exec(trimmed)) && MOOSE_WHO_INDEF[m[1]]) {
    return `Denizi boşalttın ve ${MOOSE_WHO_INDEF[m[1]]} buldun!`;
  }
  if ((m = /^The (\w+) floats!$/.exec(trimmed)) && MOOSE_TOY[m[1]]) {
    return `${MOOSE_TOY[m[1]]} yüzüyor!`;
  }
  if ((m = /^The (\w+) sinks!$/.exec(trimmed)) && MOOSE_TOY[m[1]]) {
    return `${MOOSE_TOY[m[1]]} batıyor!`;
  }
  if ((m = /^Gulls on a giant (.+)!$/.exec(trimmed)) && MOOSE_GULL[m[1]]) {
    return `Dev ${MOOSE_GULL[m[1]]} üstünde martılar!`;
  }
  if ((m = /^Up goes the (.+)!$/.exec(trimmed)) && MOOSE_WHO_NOM[m[1]]) {
    return `Hop yukarı ${MOOSE_WHO_NOM[m[1]]}!`;
  }

  // --- boom-boom-squeak ---
  if ((m = /^(.+)! Now the same again!$/.exec(trimmed))) {
    const parts = m[1].split(/,\s*/).map(w => BBS_WORD[w.toLowerCase()]);
    if (parts.every(Boolean)) return [...parts, BBS_AGAIN_TAIL];
  }

  // --- button-up ---
  if ((m = /^Shh! The (.+)'s asleep\. Dress the guinea pigs!$/.exec(trimmed)) && BU_WHO[m[1]]) {
    return `Şşt! ${BU_WHO[m[1]]} uyuyor. Kobayları giydir!`;
  }
  if ((m = /^The (.+) dreams too\. Find the same clothes!$/.exec(trimmed)) && BU_WHO_TOO[m[1]]) {
    return `${BU_WHO_TOO[m[1]]} rüya görüyor. Aynı kıyafetleri bul!`;
  }
  if ((m = /^One perfectly normal (.+)\.$/.exec(trimmed)) && BU_WHO_LOWER[m[1]]) {
    return `Tamamen normal bir ${BU_WHO_LOWER[m[1]]}.`;
  }
  if ((m = /^Did the Mayor (\w+)\?$/.exec(trimmed)) && BU_NOISE[m[1]]) {
    return `Başkan az önce ${BU_NOISE[m[1]]}?`;
  }
  if ((m = /^(\w+)\? Pull off the Mayor's hat!$/.exec(trimmed)) && BU_NOISE_CAP[m[1].toLowerCase()]) {
    return `${BU_NOISE_CAP[m[1].toLowerCase()]}? Başkanın şapkasını çek!`;
  }
  if ((m = /^The Mayor was (\w+)!$/.exec(trimmed)) && BU_KIDS_WAS[m[1].toLowerCase()]) {
    return `Başkan meğer ${BU_KIDS_WAS[m[1].toLowerCase()]}!`;
  }
  if ((m = /^Poke! Up go the (\w+)!$/.exec(trimmed)) && BU_KIDS[m[1]]) {
    return `Dokun! Yukarı çıkıyor ${BU_KIDS[m[1]]}!`;
  }

  // --- cheeky-chipmunks ---
  if ((m = /^Rain! Poke the (\w+) to keep it dry!$/.exec(trimmed)) && CC_ACC[m[1]]) {
    return `Yağmur! Kuru kalması için ${CC_ACC[m[1]]} it!`;
  }
  if ((m = /^Into the cheek! Now the (\w+)!$/.exec(trimmed)) && CC_NOM[m[1]]) {
    return `Hoop yanağa! Şimdi ${CC_INDEF[m[1]]}!`;
  }
  if ((m = /^Who has his (\w+)\? Poke that cheek!$/.exec(trimmed)) && CC_GEN[m[1]]) {
    return `Onun ${CC_GEN[m[1]]} kimde? O yanağa dokun!`;
  }
  if ((m = /^Two things! The (\w+) and the (\w+)!$/.exec(trimmed)) && CC_INDEF[m[1]] && CC_INDEF[m[2]]) {
    return ['İki şey birden!', `${CC_NOM[m[1]]}!`, `Ve ${CC_INDEF[m[2]]}!`];
  }
  if ((m = /^And the (\w+)! Where is it\?$/.exec(trimmed)) && CC_INDEF[m[1]]) {
    return `Peki ${CC_INDEF[m[1]]}! O nerede?`;
  }
  if ((m = /^Tea from an? (\w+)\?$/.exec(trimmed)) && CC_ABL[m[1]]) {
    return `${capTr(CC_ABL[m[1]])} çay mı içilir?`;
  }
  if ((m = /^Can you toot an? (\w+)\?$/.exec(trimmed)) && CC_INDEF[m[1]]) {
    return `${CC_NOM[m[1]]} öter mi hiç?`;
  }
  if ((m = /^A bite of (\w+)\? Chewy!$/.exec(trimmed)) && CC_ABL[m[1]]) {
    return `${capTr(CC_ABL[m[1]])} bir ısırık mı? Çiğnenmez ki!`;
  }
  if ((m = /^An? (\w+) for a hat\?$/.exec(trimmed)) && CC_INDEF[m[1]]) {
    return `${CC_NOM[m[1]]} şapka olur mu?`;
  }
  if ((m = /^An? (\w+) for an umbrella\?$/.exec(trimmed)) && CC_INDEF[m[1]]) {
    return `${CC_NOM[m[1]]} şemsiye olur mu?`;
  }
  if ((m = /^A nap on an? (\w+)\?$/.exec(trimmed)) && CC_LOC[m[1]]) {
    return `${capTr(CC_LOC[m[1]])} uyunur mu?`;
  }
  if ((m = /^Hello\? This is an? (\w+)!$/.exec(trimmed)) && CC_INDEF[m[1]]) {
    return `Alo? Bu bir ${CC_INDEF[m[1]]}!`;
  }
  if ((m = /^An? (\w+) on his foot\?$/.exec(trimmed)) && CC_INDEF[m[1]]) {
    return `Ayağına ${CC_INDEF[m[1]]} mi giyecek?`;
  }
  if ((m = /^So that's where the (\w+) is!$/.exec(trimmed)) && CC_INDEF[m[1]]) {
    return `Demek ${CC_INDEF[m[1]]} oradaymış!`;
  }
  if ((m = /^The (\w+) is still in a cheek\.$/.exec(trimmed)) && CC_INDEF[m[1]]) {
    return `${CC_NOM[m[1]]} hâlâ bir yanakta.`;
  }
  if ((m = /^Look! That cheek looks like an? (\w+)!$/.exec(trimmed)) && CC_LIKE[m[1]]) {
    return `Bak! O yanak ${CC_LIKE[m[1]]} benziyor!`;
  }
  if ((m = /^(\w+)!$/.exec(trimmed)) && CC_NOM[m[1].toLowerCase()]) {
    return `${CC_NOM[m[1].toLowerCase()]}!`;
  }

  // --- excuse-me-olga ---
  if ((m = /^Olga gulped the (.+)! Push it up!$/.exec(trimmed)) && OLGA_ACC[m[1]]) {
    return `Olga ${OLGA_ACC[m[1]]} yuttu! Yukarı it!`;
  }
  if ((m = /^Find (.+)!$/.exec(trimmed)) && OLGA_OWN_ACC[m[1]]) {
    return `${OLGA_OWN_ACC[m[1]]} bul!`;
  }
  if ((m = /^That's (.+)!$/.exec(trimmed)) && OLGA_OWN[m[1]]) {
    return `Bu ${OLGA_OWN[m[1]]}!`;
  }

  // --- gulp ---
  if ((m = /^First the (\w+)\. Then the (\w+)!$/.exec(trimmed)) && GULP_WHO[m[1]] && GULP_WHO[m[2]]) {
    if (m[1] === 'mouse' && m[2] === 'frog') return 'İlk önce fare, ardından kurbağa!';
    return `Önce ${GULP_WHO[m[1]]}. Sonra ${GULP_WHO[m[2]]}!`;
  }
  if ((m = /^The (\w+) is next!$/.exec(trimmed)) && GULP_WHO[m[1]]) {
    return `Sırada ${GULP_WHO[m[1]]} var!`;
  }

  // --- laundry-goats ---
  if ((m = /^(\w+) (\w+)!$/.exec(trimmed)) && LG_PAT[m[1].toLowerCase()] && LG_KIND[m[2]]) {
    return `${capTr(LG_PAT[m[1].toLowerCase()])} ${LG_KIND[m[2]]}!`;
  }
  if ((m = /^Cheeky! (\w+) go with (\w+)!$/.exec(trimmed)) && LG_PLUR[m[2]]) {
    return `Yaramaz! ${capTr(LG_PLUR[m[2]])} ${LG_PLUR_DAT[m[2]]} gider!`;
  }
  if ((m = /^(\w+)! Who else is (\w+)\?$/.exec(trimmed)) && LG_PLUR[m[1].toLowerCase()] && LG_PAT[m[2]]) {
    return `${capTr(LG_PLUR[m[1].toLowerCase()])}! Başka kim ${LG_PAT[m[2]]}?`;
  }
  if ((m = /^(\w+) only likes (\w+)!$/.exec(trimmed)) && LG_GOAT[m[1]] && LG_PLUR_ACC[m[2]]) {
    return `${LG_GOAT[m[1]]} sadece ${LG_PLUR_ACC[m[2]]} sever!`;
  }
  if ((m = /^Hiccup! (\w+) only likes (\w+)!$/.exec(trimmed)) && LG_GOAT[m[1]] && LG_PLUR_ACC[m[2]]) {
    return `Hık! ${LG_GOAT[m[1]]} sadece ${LG_PLUR_ACC[m[2]]} sever!`;
  }
  if ((m = /^Uh-oh! Everything turned (\w+)!$/.exec(trimmed)) && LG_DYE[m[1]]) {
    return `Eyvah! Her şey ${LG_DYE[m[1]]} oldu!`;
  }

  // --- popcorn-pony & yarn-yak numbers ---
  if ((m = /^(\w+)!$/.exec(trimmed)) && TR_NUM[m[1].toLowerCase()]) {
    return `${capTr(TR_NUM[m[1].toLowerCase()])}!`;
  }
  if ((m = /^(\w+) pops?!$/.exec(trimmed)) && TR_NUM[m[1].toLowerCase()]) {
    return `${capTr(TR_NUM[m[1].toLowerCase()])} patlama!`;
  }
  if ((m = /^(\w+) pops?, right to the chick!$/.exec(trimmed)) && TR_NUM[m[1].toLowerCase()]) {
    return `${capTr(TR_NUM[m[1].toLowerCase()])} patlama, tam civcive!`;
  }
  if ((m = /^(.+) makes? (\w+)!$/.exec(trimmed)) && TR_NUM[m[2]]) {
    const parts = m[1].split(' and ').map(w => TR_NUM[w.toLowerCase()]);
    if (parts.every(Boolean)) {
      if (parts.length === 2) return `${capTr(parts[0])} ile ${parts[1]}, ${TR_NUM[m[2]]} eder!`;
      if (parts.length === 3) return `${capTr(parts[0])}, ${parts[1]} ve ${parts[2]}, ${TR_NUM[m[2]]} eder!`;
      return `${capTr(TR_NUM[m[2]])} patlama!`;
    }
  }

  // --- puffer-seesaw ---
  if ((m = /^(\w+)!$/.exec(trimmed)) && PS_NAME[m[1]]) {
    return `${PS_NAME[m[1]]}!`;
  }
  if ((m = /^(\w+)! Make Poff the same size!$/.exec(trimmed)) && PS_NAME[m[1]]) {
    return `${PS_NAME[m[1]]}! Pof’u aynı boyda yap!`;
  }
  if ((m = /^Up goes (\w+)!$/.exec(trimmed)) && PS_NAME[m[1]]) {
    return `Yukarı çıkıyor ${PS_NAME[m[1]]}!`;
  }
  if ((m = /^Up goes (\w+)! Let go when it's level!$/.exec(trimmed)) && PS_NAME[m[1]]) {
    return `Yukarı çıkıyor ${PS_NAME[m[1]]}! Dengeye gelince bırak!`;
  }
  if ((m = /^A bubble as big as (\w+)!$/.exec(trimmed)) && PS_NAME[m[1]]) {
    return `${PS_NAME[m[1]]} kadar büyük bir baloncuk!`;
  }
  if ((m = /^(\w+) fits just right!$/.exec(trimmed)) && PS_NAME[m[1]]) {
    return `${PS_NAME[m[1]]} tam sığdı!`;
  }
  if ((m = /^Bye-bye, (\w+)!$/.exec(trimmed)) && PS_NAME[m[1]]) {
    return `Güle güle, ${PS_NAME[m[1]]}!`;
  }
  if ((m = /^Make him as big as (\w+), or (\w+)!$/.exec(trimmed)) && PS_NAME[m[1]] && PS_NAME[m[2]]) {
    return `Onu ${PS_NAME[m[1]]} ya da ${PS_NAME[m[2]]} kadar büyüt!`;
  }
  if ((m = /^Now (\w+)! How big is (\w+)\?$/.exec(trimmed)) && PS_NAME[m[1]]) {
    return `Şimdi ${PS_NAME[m[1]]}! ${PS_NAME[m[1]]} ne kadar büyük?`;
  }

  // --- shadow-sneeze ---
  if ((m = /^Can your hand make a (\w+) too\?$/.exec(trimmed)) && SS_PUPPET[m[1]]) {
    return `Senin elin de ${SS_PUPPET[m[1]]} yapabilir mi?`;
  }
  if ((m = /^(Magnus|The \w+) (\w+) like a (\w+)!$/.exec(trimmed)) && SS_ACT[m[2]] && SS_ANIM[m[3]]) {
    const wearer = m[1] === 'Magnus' ? 'Magnus' : capTr(SS_ANIM[m[1].slice(4)] || '');
    if (wearer) return `${wearer}, ${SS_ANIM[m[3]]} gibi ${SS_ACT[m[2]]}!`;
  }
  if ((m = /^Down comes the (\w+)!$/.exec(trimmed)) && SS_ANIM[m[1]]) {
    return `İşte ${SS_ANIM[m[1]]} aşağı indi!`;
  }
  if ((m = /^Snap! That's the (\w+)'s shadow!$/.exec(trimmed)) && SS_GEN[m[1]]) {
    return `Şak! İşte ${SS_GEN[m[1]]} gölgesi!`;
  }
  if ((m = /^Pop! It was the (\w+)!$/.exec(trimmed)) && SS_WAS[m[1]]) {
    return `Pat! Meğer ${SS_WAS[m[1]]}!`;
  }

  // --- stretchy-weasel ---
  if ((m = /^The (\w+) are stuck! Stretch to their door!$/.exec(trimmed)) && SW_PLUR[m[1]]) {
    return `${SW_PLUR[m[1]]} mahsur kalmış! Kapılarına uzan!`;
  }
  if ((m = /^Hop on, (\w+)!$/.exec(trimmed)) && SW_SING[m[1]]) {
    return `Atla bakalım, ${SW_SING[m[1]]}!`;
  }
  if ((m = /^Wait! The (\w+) is still waving!$/.exec(trimmed)) && SW_SING[m[1]]) {
    return `Bekle! ${capTr(SW_SING[m[1]])} hâlâ el sallıyor!`;
  }

  // --- yarn-yak ---
  if ((m = /^([A-Za-z, ]+)\.\.\.$/.exec(trimmed))) {
    const nums = m[1].split(/,\s*/).map(w => TR_NUM[w.toLowerCase()]);
    if (nums.every(Boolean)) return `${nums.map((w, i) => (i ? w : capTr(w))).join(', ')}...`;
  }
  if ((m = /^([A-Za-z, ]+)\.\.\. (\w+)!$/.exec(trimmed)) && TR_NUM[m[2]]) {
    const nums = m[1].split(/,\s*/).map(w => TR_NUM[w.toLowerCase()]);
    if (nums.every(Boolean)) return `${nums.map((w, i) => (i ? w : capTr(w))).join(', ')}... ${TR_NUM[m[2]]}!`;
  }
  if ((m = /^Hee hee, I'm (\w+)!$/.exec(trimmed)) && TR_NUM[m[1]]) {
    return `Hi hi, ben ${TR_NUM[m[1]]}!`;
  }
  if ((m = /^Tickles! I'm (\w+)!$/.exec(trimmed)) && TR_NUM[m[1]]) {
    return `Gıdıklandım! Ben ${TR_NUM[m[1]]}!`;
  }
  if ((m = /^Not yet, I'm (\w+)!$/.exec(trimmed)) && TR_NUM[m[1]]) {
    return `Daha değil, ben ${TR_NUM[m[1]]}!`;
  }
  if ((m = /^Copycat! I'm (\w+)!$/.exec(trimmed)) && TR_NUM[m[1]]) {
    return `Taklitçi! Ben ${TR_NUM[m[1]]}!`;
  }
  if ((m = /^Two (\w+)s\? Copycat!$/.exec(trimmed)) && TR_NUM_Q[m[1]]) {
    return `İki tane ${TR_NUM_Q[m[1]]}? Taklitçi!`;
  }

  return trimmed;
}
