clearOldAppointments();
const services = document.querySelectorAll('.service');
const totalSpan = document.getElementById('total');
const form = document.getElementById('form');
const dateInput = document.getElementById('date');
const timeSelect = document.getElementById('time');

let selectedService = "";
let selectedPrice = 0;

// ===============================
// Horários de trabalho
// ===============================
const startHour = 9;   // 09:00
const endHour = 18;    // 18:00
const interval = 60;   // minutos

// ===============================
// Selecionar serviço
// ===============================
services.forEach(service => {

    service.addEventListener('click', () => {

        services.forEach(s => s.classList.remove('selected'));

        service.classList.add('selected');

        selectedService = service.dataset.name;
        selectedPrice = service.dataset.price;

        totalSpan.textContent = selectedPrice;

    });

});

// ===============================
// Buscar agendamentos
// ===============================
function getAppointments() {
    return JSON.parse(localStorage.getItem("appointments")) || [];
}

// ===============================
// Salvar
// ===============================
function saveAppointment(date, time) {

    const appointments = getAppointments();

    appointments.push({ date, time });

    localStorage.setItem("appointments", JSON.stringify(appointments));
}

// ===============================
// Verificar ocupado
// ===============================
function isTimeTaken(date, time) {

    const appointments = getAppointments();
    function clearOldAppointments() {

    const today = new Date().toISOString().split("T")[0];

    let appointments = getAppointments();

    appointments = appointments.filter(app =>
        app.date >= today
    );

    localStorage.setItem("appointments", JSON.stringify(appointments));
}

    return appointments.some(app =>
        app.date === date && app.time === time
    );
}

// ===============================
// Gerar horários livres
// ===============================
function generateTimes(date) {

    timeSelect.innerHTML =
        '<option value="">Selecione um horário</option>';

    if (!date) return;

    for (let hour = startHour; hour < endHour; hour++) {

        const time = `${hour.toString().padStart(2, '0')}:00`;

        if (!isTimeTaken(date, time)) {

            const option = document.createElement("option");
            option.value = time;
            option.textContent = time;

            timeSelect.appendChild(option);
        }
    }
}

// ===============================
// Atualizar ao mudar data
// ===============================
dateInput.addEventListener("change", () => {
    generateTimes(dateInput.value);
});

// ===============================
// Enviar formulário
// ===============================
form.addEventListener('submit', function(e){

    e.preventDefault();

    if(!selectedService){
        alert("Escolha um serviço!");
        return;
    }

    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const date = dateInput.value;
    const time = timeSelect.value;
    const payment = document.getElementById('payment').value;
    const obs = document.getElementById('obs').value;

    if(!time){
        alert("Escolha um horário!");
        return;
    }

    if(payment === ""){
        alert("Escolha a forma de pagamento!");
        return;
    }

    if(isTimeTaken(date, time)){
        alert("Esse horário já foi reservado!");
        return;
    }

    saveAppointment(date, time);

    const message = `
Olá! Gostaria de agendar:

👤 Nome: ${name}
📞 Telefone: ${phone}
💅 Serviço: ${selectedService}
💰 Valor: R$ ${selectedPrice},00
💳 Pagamento: ${payment}
📅 Data: ${date}
⏰ Horário: ${time}
📝 Obs: ${obs || "Nenhuma"}

Studio Ana Gomes
`;

    const whatsappLink =
        `https://wa.me/5532998540652?text=${encodeURIComponent(message)}`;

    window.open(whatsappLink, "_blank");

    alert("Horário reservado!");

    form.reset();
    timeSelect.innerHTML =
        '<option value="">Selecione um horário</option>';

    totalSpan.textContent = "0";
});