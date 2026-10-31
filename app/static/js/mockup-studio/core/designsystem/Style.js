export const StyleType = {
    COLOR: 'COLOR',
    TEXT: 'TEXT',
    EFFECT: 'EFFECT',
    GRID: 'GRID'
};

export class Style {
    constructor(id = crypto.randomUUID(), name = 'New Style', type = StyleType.COLOR, value = null) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.value = value;
    }
}
