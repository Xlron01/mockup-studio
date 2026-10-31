/**
 * Command.js
 * The base interface for the Command pattern used by the History Engine.
 */
export class Command {
    constructor() {
        if (new.target === Command) {
            throw new TypeError("Cannot construct Command instances directly");
        }
    }

    /**
     * Executes the command.
     */
    execute() {
        throw new Error("Must implement execute method");
    }

    /**
     * Reverts the command.
     */
    undo() {
        throw new Error("Must implement undo method");
    }
}

/**
 * MacroCommand
 * A command that groups multiple commands into a single transaction.
 */
export class MacroCommand extends Command {
    constructor(name, commands) {
        super();
        this.name = name;
        this.commands = commands || [];
    }

    execute() {
        for (const cmd of this.commands) {
            cmd.execute();
        }
    }

    undo() {
        // Must undo in reverse order
        for (let i = this.commands.length - 1; i >= 0; i--) {
            this.commands[i].undo();
        }
    }
}
