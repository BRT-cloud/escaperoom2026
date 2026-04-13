class Store {
    constructor() {
        this.state = {
            currentStage: 1,
            maxStage: 10,
            isSubtitlesEnabled: false,
            isEasyReadEnabled: false,
        };
        this.listeners = [];
    }

    getState() {
        return this.state;
    }

    setState(newState) {
        this.state = { ...this.state, ...newState };
        this.notify();
    }

    subscribe(listener) {
        this.listeners.push(listener);
    }

    notify() {
        this.listeners.forEach(listener => listener(this.state));
    }
}

export const store = new Store();
