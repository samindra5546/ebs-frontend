// Defines an object to hold the local storage utility methods and stored data.
const localStorageUtility = {
  storedData: {}, // Initializes an empty object to store local storage data.

  /**
   * Saves the current state of the local storage.
   * This method captures all key-value pairs in local storage and stores them
   * in the `storedData` object for later retrieval.
   */
  saveState: function () {
    Object.keys(localStorage).forEach((key) => {
      this.storedData[key] = localStorage.getItem(key);
    });
  },

  /**
   * Restores the local storage to its previously saved state.
   * This method iterates over the `storedData` object and restores each key-value
   * pair back into the local storage, ensuring the local storage state is reset
   * to its state at the time of the last save.
   */
  restoreState: function () {
    localStorage.clear(); // Clears the current local storage to prevent pollution.
    Object.keys(this.storedData).forEach((key) => {
      localStorage.setItem(key, this.storedData[key]);
    });
  }
};

// Adding the utility methods to Cypress commands for easy usage in tests.
Cypress.Commands.add(
  'saveLocalStorageState',
  localStorageUtility.saveState.bind(localStorageUtility)
);
Cypress.Commands.add(
  'restoreLocalStorageState',
  localStorageUtility.restoreState.bind(localStorageUtility)
);
