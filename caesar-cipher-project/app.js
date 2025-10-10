const TURKISH_ALPHABET = "abcçdefgğhıijklmnoöprsştuüvyz";
const ALPHABET_SIZE = TURKISH_ALPHABET.length; // 29
const TURKISH_FREQUENCIES = ['a', 'e', 'i', 'n', 'r'];

function processText(text, key, direction) {
    let result = '';
    text = text.toLowerCase().replace(/[^a-zçğıöşü]/g, '');

    let shift = (key % ALPHABET_SIZE) * direction;

    for (const char of text) {
        const charIndex = TURKISH_ALPHABET.indexOf(char);

        if (charIndex === -1) {
            result += char;
            continue;
        }

        let newIndex = (charIndex + shift) % ALPHABET_SIZE;

        if (newIndex < 0) {
            newIndex += ALPHABET_SIZE;
        }

        result += TURKISH_ALPHABET[newIndex];
    }
    return result;
}

function showSection(sectionId) {
    document.querySelectorAll('.app-section').forEach(section => {
        section.classList.add('hidden');
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    document.getElementById(sectionId).classList.remove('hidden');
}

function formatDecryptedText(text, charsPerGroup = 60) {
    let formattedText = '';
    for (let i = 0; i < text.length; i += charsPerGroup) {
        formattedText += text.substring(i, i + charsPerGroup) + ' ';
    }
    return formattedText.trim();
}
showSection('encrypt');

function handleEncrypt() {
    const text = document.getElementById('encrypt-text').value;
    const key = parseInt(document.getElementById('encrypt-key').value);

    if (!text || !key) return alert("Metin ve anahtar giriniz!");

    const result = processText(text, key, 1);

    const formattedResult = formatDecryptedText(result, 60);

    document.getElementById('encrypted-output').textContent = formattedResult;
}

function handleDecrypt() {
    const text = document.getElementById('decrypt-text').value;
    const key = parseInt(document.getElementById('decrypt-key').value);

    if (!text || !key) return alert("Metin ve anahtar giriniz!");

    const result = processText(text, key, -1);

    const formattedResult = formatDecryptedText(result, 60);

    document.getElementById('decrypted-output').textContent = formattedResult;
}

function handleCrack() {
    const cipherText = document.getElementById('crack-text').value;
    const outputDiv = document.getElementById('cracked-output');
    outputDiv.innerHTML = '';

    if (!cipherText) return alert("Şifreli metin giriniz!");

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

    outputDiv.innerHTML += `<h4>Şifreli Metinde En Sık Kullanılan Harf: "${mostFrequentChar.toUpperCase()}"</h4>`;

    const cipherIndex = TURKISH_ALPHABET.indexOf(mostFrequentChar);

    for (const commonChar of TURKISH_FREQUENCIES) {
        const plainIndex = TURKISH_ALPHABET.indexOf(commonChar);

        let guessedKey = (cipherIndex - plainIndex);

        const decryptedText = processText(cipherText, guessedKey, -1);

        const formattedOutput = formatDecryptedText(decryptedText, 60);

        outputDiv.innerHTML += `
            <p>
                Anahtar (Kaydırma): ${guessedKey} (("${commonChar.toUpperCase()}" harfi "${mostFrequentChar.toUpperCase()}" ile şifrelenmişse)<br>
                Olası Düz Metin: <strong>${formattedOutput}</strong>
            </p>
            <hr>
        `;
    }
}