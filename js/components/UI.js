export class UI {
    static showToast(message, duration = 3000) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        container.appendChild(toast);
        
        setTimeout(() => {
            if (container.contains(toast)) {
                container.removeChild(toast);
            }
        }, duration);
    }

    static showClearModal(message, onNext) {
        const modal = document.getElementById('modal-container');
        const messageEl = document.getElementById('modal-message');
        const nextBtn = document.getElementById('next-stage-btn');
        
        messageEl.textContent = message;
        modal.classList.remove('hidden');

        const handleNext = () => {
            modal.classList.add('hidden');
            nextBtn.removeEventListener('click', handleNext);
            onNext();
        };

        nextBtn.addEventListener('click', handleNext);
    }
}
