// A. Sabitler ve Yardımcı Fonksiyonlar

const TURKISH_ALPHABET = "abcçdefgğhıijklmnoöprsştuüvyz";
const ALPHABET_SIZE = TURKISH_ALPHABET.length; // 29

// Türkçede en sık kullanılan harfler (Frekans Analizi için)
const TURKISH_FREQUENCIES = ['a', 'e', 'i', 'n', 'r'];


/**
 * Verilen metni ve anahtarı kullanarak şifreleme/de-şifreleme yapar.
 * İşlem: 1 (Şifreleme), -1 (De-Şifreleme)
 */
function processText(text, key, direction) {
    let result = '';

    // Metni küçük harfe çevirip boşlukları ve noktalamayı atlamak için temizliyoruz
    // NOT: Ödevde boşluklar dikkate alınmayabilir dense de, metin temizleme burada yapılıyor.
    text = text.toLowerCase().replace(/[^a-zçğıöşü]/g, '');

    // Anahtarı alfabenin boyutuna göre modunu alıyoruz
    let shift = (key % ALPHABET_SIZE) * direction;

    for (const char of text) {
        const charIndex = TURKISH_ALPHABET.indexOf(char);

        // Eğer harf alfabede yoksa, atlayabiliriz.
        if (charIndex === -1) {
            result += char;
            continue;
        }

        let newIndex = (charIndex + shift) % ALPHABET_SIZE;

        // Mod alma negatif sonuç verirse, alfabenin sonuna kaydır.
        if (newIndex < 0) {
            newIndex += ALPHABET_SIZE;
        }

        result += TURKISH_ALPHABET[newIndex];
    }
    return result;
}


// B. Arayüz Yönetimi ve Formatlama Fonksiyonu

/**
 * Navigasyona tıklandığında ilgili bölümü gösterir, diğerlerini gizler.
 */
function showSection(sectionId) {
    document.querySelectorAll('.app-section').forEach(section => {
        section.classList.add('hidden');
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    document.getElementById(sectionId).classList.remove('hidden');
}

/**
 * Uzun metinleri belirli karakter aralıklarında boşluk ekleyerek formatlar.
 */
function formatDecryptedText(text, charsPerGroup = 60) {
    let formattedText = '';
    for (let i = 0; i < text.length; i += charsPerGroup) {
        // Her 60 karakterde bir boşluk ekleyerek tarayıcının metni kırmasını sağlar.
        formattedText += text.substring(i, i + charsPerGroup) + ' ';
    }
    return formattedText.trim();
}

// Başlangıçta ilk bölümü göster (Şifreleme)
showSection('encrypt');


// C. Olay İşleyicileri (Ödevin Ana Fonksiyonları)

function handleEncrypt() {
    const text = document.getElementById('encrypt-text').value;
    const key = parseInt(document.getElementById('encrypt-key').value);

    if (!text || !key) return alert("Metin ve anahtar giriniz!");

    const result = processText(text, key, 1); // 1 = Şifreleme

    // YENİ DÜZELTME: Şifreli metni formatla
    const formattedResult = formatDecryptedText(result, 60);

    document.getElementById('encrypted-output').textContent = formattedResult;
}

function handleDecrypt() {
    const text = document.getElementById('decrypt-text').value;
    const key = parseInt(document.getElementById('decrypt-key').value);

    if (!text || !key) return alert("Metin ve anahtar giriniz!");

    const result = processText(text, key, -1); // -1 = De-Şifreleme

    // DÜZELTME: Düz metni formatla
    const formattedResult = formatDecryptedText(result, 60);

    document.getElementById('decrypted-output').textContent = formattedResult;
}

function handleCrack() {
    const cipherText = document.getElementById('crack-text').value;
    const outputDiv = document.getElementById('cracked-output');
    outputDiv.innerHTML = ''; // Önceki çıktıları temizle

    if (!cipherText) return alert("Şifreli metin giriniz!");

    // 1. Şifreli Metindeki En Sık Kullanılan Harfi Bul (Frekans Analizi)
    const freqMap = {};
    for (const char of cipherText.toLowerCase()) {
        if (TURKISH_ALPHABET.includes(char)) {
            freqMap[char] = (freqMap[char] || 0) + 1;
        }
    }

    let mostFrequentChar = '';
    let maxCount = 0;
    for (const char in freqMap) {
        if (freqMap[char] > maxCount) {
            maxCount = freqMap[char];
            mostFrequentChar = char;
        }
    }

    if (!mostFrequentChar) {
        outputDiv.innerHTML = '<p>Analiz edilebilecek yeterli Türkçe karakter bulunamadı.</p>';
        return;
    }

    // 2. Ödev Kuralına Göre Olası Düz Metinleri Üret
    outputDiv.innerHTML += `<h4>Şifreli Metinde En Sık Kullanılan Harf: "${mostFrequentChar.toUpperCase()}"</h4>`;

    const cipherIndex = TURKISH_ALPHABET.indexOf(mostFrequentChar);

    for (const commonChar of TURKISH_FREQUENCIES) {
        const plainIndex = TURKISH_ALPHABET.indexOf(commonChar);

        // Olası anahtar (kaydırma miktarı) hesapla
        let guessedKey = (cipherIndex - plainIndex);

        const decryptedText = processText(cipherText, guessedKey, -1);

        // YENİ DÜZELTME: Olası düz metni formatla
        const formattedOutput = formatDecryptedText(decryptedText, 60);

        // Çıktıyı formatla
        outputDiv.innerHTML += `
            <p>
                Anahtar (Kaydırma): ${guessedKey} (("${commonChar.toUpperCase()}" harfi "${mostFrequentChar.toUpperCase()}" ile şifrelenmişse)<br>
                Olası Düz Metin: <strong>${formattedOutput}</strong>
            </p>
            <hr>
        `;
    }
}