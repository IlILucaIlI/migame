const menuVideo = document.getElementById('menuVideo'); 
const mainMenu = document.getElementById('mainMenu');

// Mostrar menú cuando carga
mainMenu.classList.add('show');

// Función que genera la ruta correcta a maps.html
function goToMaps() {
    const currentPath = window.location.pathname;  
    const folder = currentPath.substring(0, currentPath.lastIndexOf('/') + 1);
    window.location.href = folder + "maps.html";
}

// Acciones de botones
mainMenu.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
        const action = btn.dataset.action;

        if (action === 'new') {
            goToMaps();
        }

        if (action === 'backIntro') {
            const currentPath = window.location.pathname;
            const folder = currentPath.substring(0, currentPath.lastIndexOf('/') + 1);
            window.location.href = folder + "intro.html";
        }
    });
});
