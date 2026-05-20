export class King {
    public name: string;
    public reign_start: number;
    public reign_end: number;
    public coronation_place: string;
    public info: string;

    constructor(
        name: string,
        reign_start: number,
        reign_end: number,
        coronation_place: string,
        info: string
    ) {
        this.name = name;
        this.reign_start = reign_start;
        this.reign_end = reign_end;
        this.coronation_place = coronation_place;
        this.info = info;
    }
}
