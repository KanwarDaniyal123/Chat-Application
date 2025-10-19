// client.js
const socket = io('http://localhost:8000');

const form = document.getElementById('send-container');
const messageInput = document.getElementById('messageInp');
const imageInput = document.getElementById('imageInp');
const messageContainer = document.querySelector('.container');

var audio = new Audio('ting.mp3');

const append = (message, position) => {
    const messageElement = document.createElement('div');
    messageElement.innerText = message;
    messageElement.classList.add('message');
    messageElement.classList.add(position);
    messageContainer.append(messageElement);
    messageContainer.scrollTop = messageContainer.scrollHeight;
    if (position == 'left') {
        console.log('sound is playing');
        audio.play();
    }
}

const appendImage = (imageData, position) => {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', position);
    const imgElement = document.createElement('img');
    imgElement.src = imageData;
    imgElement.style.maxWidth = '100%';
    imgElement.style.borderRadius = '10px';
    messageElement.appendChild(imgElement);
    messageContainer.append(messageElement);
    messageContainer.scrollTop = messageContainer.scrollHeight;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = messageInput.value;
    append(`You: ${message}`, 'right');
    socket.emit('send', message);
    messageInput.value = '';
});

imageInput.addEventListener('change', function (event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const imageData = e.target.result;
            appendImage(imageData, 'right'); // Show the image in the sender's chat
            socket.emit('send-image', imageData);
        };
        reader.readAsDataURL(file);
    }
});

const name = prompt("Enter your name to join LetsChat");
socket.emit('new-user-joined', name);

socket.on('user-joined', name => {
    append(`${name} joined the chat`, 'right');
});

socket.on('receive', data => {
    append(`${data.name}: ${data.message}`, 'left');
});

socket.on('receive-image', data => {
    appendImage(data.image, 'left');
});

socket.on('left', name => {
    append(`${name} left the chat`, 'left');
});
