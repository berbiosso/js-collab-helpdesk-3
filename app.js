const form = document.querySelector('#ticket-form');
const userInput = document.querySelector('#ticket-user');
const titleInput = document.querySelector('#ticket-title');
const filterSelect = document.querySelector('#status-filter');
const visibleCountEl = document.querySelector('#visible-count');
const totalCountEl = document.querySelector('#total-count');
const emptyMsg = document.querySelector('#empty-message');
const list = document.querySelector('#ticket-list');
const statusMsg = document.querySelector('#status-message');

let tickets = [];
let nextId = 1;

function addTicket(ticketsArray, user, title, priority) {
    if (ticketsArray.length >= 1000) {
        throw new Error('Za dużo zgłoszeń (max 1000)');
    }

    const cleanUser = user.trim();
    if (cleanUser.length < 2 || cleanUser.length > 50) {
        throw new Error('Podaj nazwę użytkownika (od 2 do 50 znaków)');
    }

    const cleanTitle = title.trim();
    if (cleanTitle.length < 3 || cleanTitle.length > 80) {
        throw new Error('Tytuł musi mieć od 3 do 80 znaków');
    }

    if (priority !== 'low' && priority !== 'normal' && priority !== 'high') {
        throw new Error('Zły priorytet');
    }

    const id = String(nextId);
    nextId = nextId + 1;

    const newTicket = {
        id: id,
        user: cleanUser,
        title: cleanTitle,
        status: 'new',
        priority: priority
    };

    const copy = ticketsArray.slice();
    copy.push(newTicket);
    return copy;
}

function changeStatus(ticketsArray, id, newStatus) {
    if (newStatus !== 'new' && newStatus !== 'doing' && newStatus !== 'done') {
        throw new Error('Zły status');
    }

    let found = false;
    const result = [];

    for (let i = 0; i < ticketsArray.length; i++) {
        const t = ticketsArray[i];
        if (t.id === id) {
            found = true;
            result.push({
                id: t.id,
                user: t.user,
                title: t.title,
                status: newStatus,
                priority: t.priority
            });
        } else {
            result.push(t);
        }
    }

    if (!found) {
        throw new Error('Nie ma takiego zgłoszenia');
    }

    return result;
}

function createTicketRow(ticket) {
    const li = document.createElement('li');

    const userSpan = document.createElement('span');
    userSpan.className = 'ticket-user';
    userSpan.textContent = ticket.user;

    const titleSpan = document.createElement('span');
    titleSpan.className = 'ticket-title';
    titleSpan.textContent = ticket.title;

    const prioritySpan = document.createElement('span');
    prioritySpan.className = 'ticket-priority';
    prioritySpan.textContent = ticket.priority;

    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Zmień status dla ' + ticket.title);

    const statuses = ['new', 'doing', 'done'];
    for (let i = 0; i < statuses.length; i++) {
        const option = document.createElement('option');
        option.value = statuses[i];
        option.textContent = statuses[i];
        if (ticket.status === statuses[i]) {
            option.selected = true;
        }
        select.append(option);
    }

    select.addEventListener('change', function (event) {
        try {
            tickets = changeStatus(tickets, ticket.id, event.target.value);
            render();
            filterSelect.focus();
            statusMsg.textContent = 'Zmieniono status na ' + event.target.value;
        } catch (error) {
            statusMsg.textContent = error.message;
        }
    });

    li.append(userSpan, titleSpan, prioritySpan, select);
    return li;
}

function render() {
    const selectedFilter = filterSelect.value;
    const visible = [];

    for (let i = 0; i < tickets.length; i++) {
        if (selectedFilter === 'all' || tickets[i].status === selectedFilter) {
            visible.push(tickets[i]);
        }
    }

    visibleCountEl.textContent = visible.length;
    totalCountEl.textContent = tickets.length;

    if (visible.length === 0) {
        emptyMsg.hidden = false;
    } else {
        emptyMsg.hidden = true;
    }

    const rows = [];
    for (let i = 0; i < visible.length; i++) {
        rows.push(createTicketRow(visible[i]));
    }

    list.replaceChildren(...rows);
}

form.addEventListener('submit', function (event) {
    event.preventDefault();

    const data = new FormData(form);
    const user = String(data.get('user') || '');
    const title = String(data.get('title') || '');
    const priority = String(data.get('priority') || 'normal');

    try {
        tickets = addTicket(tickets, user, title, priority);
        render();
        userInput.value = '';
        titleInput.value = '';
        userInput.focus();
        statusMsg.textContent = 'Dodano zgłoszenie';
    } catch (error) {
        statusMsg.textContent = error.message;
        if (user.trim().length < 2) {
            userInput.focus();
        } else {
            titleInput.focus();
        }
    }
});

filterSelect.addEventListener('change', function () {
    render();
    statusMsg.textContent = 'Wybrano filtr: ' + filterSelect.value;
});

render();
