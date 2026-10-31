/**
 * HistoryManager.js
 * Manages the stack of executed commands for Undo/Redo functionality.
 */
export class HistoryManager {
    constructor(eventBus = null) {
        this.undoStack = [];
        this.redoStack = [];
        this.limit = 100;
        this.eventBus = eventBus;
        
        // Transaction support
        this._activeTransaction = null;
    }

    /**
     * Begin a transaction to group multiple commands.
     */
    beginTransaction(name = 'Transaction') {
        if (this._activeTransaction) {
            console.warn("A transaction is already active. Ignoring beginTransaction.");
            return;
        }
        this._activeTransaction = {
            name: name,
            commands: []
        };
    }

    /**
     * Commit the active transaction.
     */
    commitTransaction() {
        if (!this._activeTransaction) return;
        
        if (this._activeTransaction.commands.length > 0) {
            // Group the commands into a single MacroCommand
            const macro = new MacroCommand(this._activeTransaction.name, this._activeTransaction.commands);
            this.undoStack.push(macro);
            this.redoStack = [];
            
            if (this.undoStack.length > this.limit) {
                this.undoStack.shift();
            }
            this._emitStateChange();
        }
        
        this._activeTransaction = null;
    }

    /**
     * Rollback the active transaction without saving it to history.
     */
    rollbackTransaction() {
        if (!this._activeTransaction) return;
        
        // Undo all commands executed during this transaction in reverse order
        const commands = this._activeTransaction.commands;
        for (let i = commands.length - 1; i >= 0; i--) {
            commands[i].undo();
        }
        
        this._activeTransaction = null;
    }

    /**
     * Execute a command. If a transaction is active, it adds to the transaction.
     * Otherwise it executes and pushes directly to history.
     * @param {Command} command 
     */
    execute(command) {
        command.execute();
        
        if (this._activeTransaction) {
            this._activeTransaction.commands.push(command);
        } else {
            this.undoStack.push(command);
            this.redoStack = [];

            if (this.undoStack.length > this.limit) {
                this.undoStack.shift();
            }

            this._emitStateChange();
        }
    }

    /**
     * Undo the last command.
     */
    undo() {
        if (this.undoStack.length === 0) return;

        const command = this.undoStack.pop();
        command.undo();
        this.redoStack.push(command);

        this._emitStateChange();
    }

    /**
     * Redo the previously undone command.
     */
    redo() {
        if (this.redoStack.length === 0) return;

        const command = this.redoStack.pop();
        command.execute();
        this.undoStack.push(command);

        this._emitStateChange();
    }

    _emitStateChange() {
        if (this.eventBus) {
            this.eventBus.emit('HistoryChanged', {
                canUndo: this.undoStack.length > 0,
                canRedo: this.redoStack.length > 0
            });
        }
    }
}
