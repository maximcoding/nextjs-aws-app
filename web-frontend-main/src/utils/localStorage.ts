import localStorageAvailable from "./localStorageAvailable";

export class LocalStorage {


    // eslint-disable-next-line class-methods-use-this
    setItem(key: string, value: any): void {
        if (value === undefined) {
            localStorage.removeItem(key)
        } else {
            localStorage.setItem(key, JSON.stringify(value))
        }
    }

    // eslint-disable-next-line class-methods-use-this
    getItem(key: string): any {
        const item = localStorageAvailable() ? localStorage.getItem(key) : null;
        if (item === null) return undefined;
        if (item === "null") return null;
        if (item === "undefined") return undefined;
        try {
            return JSON.parse(item);
        } catch {
            console.error('cannot parse from localStorage', key);
        }
        return item;
    }

    public removeItem(key: string): void {
        if (this.getItem(key)) {
            localStorage.removeItem(key);
        }
    }
/* eslint-disable class-methods-use-this */

    public clear() {
        if (localStorageAvailable()) {
            window.localStorage.clear();
        }
    }
}

export const appLocalStorage = new LocalStorage();
