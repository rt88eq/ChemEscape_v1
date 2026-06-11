document.addEventListener('DOMContentLoaded', () => {
    const hotspots = document.querySelectorAll('.hotspot');
    const modal = document.getElementById('modal-overlay');
    const modalText = document.getElementById('modal-text');
    const modalImg = document.getElementById('modal-image');
    const closeBtn = document.querySelector('.close-btn');
    const inventoryList = document.getElementById('inventory-list');
    
    const keypadUI = document.getElementById('keypad-ui');
    const beakerPasskeyInput = document.getElementById('beaker-passkey-input'); // Renamed for clarity
    const submitBtn = document.getElementById('submit-passkey');
    const keypadError = document.getElementById('keypad-error');
    const titrationUI = document.getElementById('titration-ui');
    const cauldronUI = document.getElementById('cauldron-ui');
    const titrateBtn = document.getElementById('titrate-btn');
    const exitDoorUI = document.getElementById('exit-door-ui');
    const exitPasskeyInput = document.getElementById('exit-passkey-input');
    const submitExitPasskeyBtn = document.getElementById('submit-exit-passkey');
    const exitKeypadError = document.getElementById('exit-keypad-error');
    const endScreen = document.getElementById('end-screen');
    const endBgLayer = document.getElementById('end-bg-layer');
    const endMessage = document.getElementById('end-message');


    const inventory = [];
    const itemImages = {
        'litmus': 'assets/litmus.png',
        'testtubes': 'assets/testtube_HCl_2.png',
        'beaker': 'assets/beaker.png',
        'salt-flask': 'assets/(nh4)2so4.png',
        'burette': 'assets/burette.png',
        'conical': 'assets/conical.png',
        'blue-litmus': 'assets/litmus_blue_2.png'
    };

    let titrationState = { acid: false, base: false };
    let cauldronState = { saltAdded: false };

    const CORRECT_BEAKER_CODE = "21122"; // For the beaker keypad
    const CORRECT_EXIT_CODE = "NiCe ONe"; // For the exit door

    // Helper to add visual items to inventory
    function addToInventory(itemId) {
        if (!inventory.includes(itemId)) {
            inventory.push(itemId);
            const img = document.createElement('img');
            img.src = itemImages[itemId] || 'placeholder.png';
            img.classList.add('inventory-item');
            img.dataset.itemId = itemId;
            
            if (itemId === 'blue-litmus') {
                // Special handling for the result of the experiment
                img.draggable = false;
                img.style.cursor = 'pointer'; 
                img.addEventListener('click', () => {
                    modalImg.src = itemImages[itemId];
                    modalImg.style.display = 'block';
                    modalText.textContent = "Litmus paper turns blue, revealing a clue.";
                    
                    // Ensure puzzle-specific UIs are hidden when just inspecting an item
                    keypadUI.classList.add('modal-hidden');
                    titrationUI.classList.add('modal-hidden');
                    cauldronUI.classList.add('modal-hidden');
                    modal.classList.remove('modal-hidden');
                });
            } else {
                // Standard draggable behavior for reagents
                img.draggable = true;
                img.addEventListener('dragstart', (e) => {
                    e.dataTransfer.setData('text/plain', itemId);
                });
            }
            
            inventoryList.appendChild(img);
        }
    }

    // Helper to remove visual items from inventory
    function removeFromInventory(itemId) {
        const index = inventory.indexOf(itemId);
        if (index > -1) {
            inventory.splice(index, 1);
        }
        const img = inventoryList.querySelector(`img[data-item-id="${itemId}"]`);
        if (img) {
            img.remove();
        }
    }

    // Setup Drag and Drop Listeners
    document.querySelectorAll('.drop-zone').forEach(zone => {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault(); // Necessary to allow a drop
        });

        zone.addEventListener('dragenter', (e) => {
            zone.classList.add('hover');
        });

        zone.addEventListener('dragleave', () => {
            zone.classList.remove('hover');
        });

        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('hover');
            const itemId = e.dataTransfer.getData('text/plain');
            const accept = zone.dataset.accept;

            if (itemId === accept) {
                handleInteraction(zone.id, itemId);
            }
        });
    });

    function handleInteraction(zoneId, itemId) {
        if (zoneId === 'drop-burette') {
            titrationState.base = true;
            removeFromInventory(itemId);
        } else if (zoneId === 'drop-conical') {
            titrationState.acid = true;
            removeFromInventory(itemId);
        } else if (zoneId === 'drop-cauldron-salt') {
            cauldronState.saltAdded = true;
            modalImg.src = 'assets/cauldron_2.png';
            modalText.textContent = "The salt dissolves. A pungent gas is evolving...";
            removeFromInventory(itemId);
        } else if (zoneId === 'drop-litmus-test' && cauldronState.saltAdded) {
            addToInventory('blue-litmus');
            modalText.textContent = "You obtained Blue Litmus.";
            removeFromInventory(itemId);
        }

        // Update Titration visuals based on combined state
        if (zoneId === 'drop-burette' || zoneId === 'drop-conical') {
            if (titrationState.acid && titrationState.base) {
                modalImg.src = 'assets/titration_full.png';
            } else if (titrationState.acid) {
                modalImg.src = 'assets/titration_acid.png'; // Only Burette filled
            } else if (titrationState.base) {
                modalImg.src = 'assets/titration_base.png'; // Only Conical filled
            }
            checkTitration();
        }
    }

    function checkTitration() {
        if (titrationState.acid && titrationState.base) {
            titrateBtn.disabled = false;
        }
    }

    titrateBtn.addEventListener('click', () => {
        addToInventory('salt-flask');
        modalText.textContent = "Reaction complete. You obtained (NH4)2SO4.";
        titrationUI.classList.add('modal-hidden');
    });

    // Prevent non-numerical input for beaker keypad
    beakerPasskeyInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
    });

    // Handle Beaker Passkey Submission
    submitBtn.addEventListener('click', () => {
        if (beakerPasskeyInput.value === CORRECT_BEAKER_CODE) {
            addToInventory('beaker');
            modalText.textContent = "Obtained NH4OH";
            keypadUI.classList.add('modal-hidden');
        } else {
            keypadError.textContent = "Incorrect password. Try again.";
            beakerPasskeyInput.value = '';
        }
    });

    // Function to handle the ending cinematic
    async function triggerEndSequence() {
        const messages = [
            "Click. The door unlocks. You have escaped...",
            "...or have you?",
            "To be continued... (or not, depending on future adrenaline and dopamine levels)"
        ];

        modal.classList.add('modal-hidden');
        endScreen.classList.remove('modal-hidden');

        for (let i = 0; i < messages.length; i++) {
            // Set the background image only when reaching the final message
            if (i === messages.length - 1) {
                endBgLayer.style.backgroundImage = "url('assets/end_background.jpg')";
                endBgLayer.classList.add('visible');
            }

            endMessage.textContent = messages[i];
            // Small delay to ensure text is updated before fade
            await new Promise(r => setTimeout(r, 100)); 
            endMessage.classList.add('visible');
            await new Promise(r => setTimeout(r, 4000)); // Stay visible for 3s
            
            // Only fade out and wait if this isn't the final message
            if (i < messages.length - 1) {
                endMessage.classList.remove('visible');
                await new Promise(r => setTimeout(r, 2000)); // Wait for fade-out transition
            }
        }
    }

    // Handle Exit Door Passkey Submission
    submitExitPasskeyBtn.addEventListener('click', () => {
        if (exitPasskeyInput.value === CORRECT_EXIT_CODE) {
            triggerEndSequence();
        } else {
            exitKeypadError.textContent = "Incorrect password. Try again.";
            exitPasskeyInput.value = '';
        }
    });

    hotspots.forEach(rect => {
        rect.addEventListener('click', () => {
            const type = rect.getAttribute('data-type');
            const info = rect.getAttribute('data-info');
            const imageSrc = rect.getAttribute('data-image');

            // Reset all puzzle UIs to hidden by default
            keypadUI.classList.add('modal-hidden');
            titrationUI.classList.add('modal-hidden');
            cauldronUI.classList.add('modal-hidden');
            exitDoorUI.classList.add('modal-hidden');

            // Update modal image
            if (imageSrc) {
                modalImg.src = imageSrc;
                modalImg.style.display = 'block';
            } else {
                modalImg.style.display = 'none';
            }
            
            // Show/Hide specific puzzle UIs based on hotspot type
            if (type === 'info') {
                // General info hotspots don't show specific UIs
            } else if (type === 'keypad') { // Beaker keypad
                keypadUI.classList.remove('modal-hidden'); 
                keypadError.textContent = ''; // Clear previous errors
                beakerPasskeyInput.value = ''; // Clear input field
            } else if (type === 'titration-setup') { // Titration setup
                titrationUI.classList.remove('modal-hidden');
            } else if (type === 'cauldron-setup') { // Cauldron
                cauldronUI.classList.remove('modal-hidden');
            } else if (type === 'door-lock') { // Exit door
                exitDoorUI.classList.remove('modal-hidden');
                exitKeypadError.textContent = '';
                exitPasskeyInput.value = '';
            }

            if (type === 'item') {
                const itemId = rect.getAttribute('data-item-id');
                addToInventory(itemId);
                const visualItem = document.getElementById(`img-${itemId}`);
                if (visualItem) visualItem.style.display = 'none';
                rect.style.display = 'none';
            }

            modalText.textContent = info;
            modal.classList.remove('modal-hidden');
        });
    });

    closeBtn.addEventListener('click', () => {
        modal.classList.add('modal-hidden');
    });
});
