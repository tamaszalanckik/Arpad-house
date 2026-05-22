import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { prisma } from '../lib/prisma';

const app = express();
const port = 80;

app.use(express.json());
app.use(cors());

app.get('/api', (_, res: Response) => {
    return res.status(200).json({
        message: 'Server is running',
    });
});

interface CustomRequest extends Request {
    data?: {
        kingName: string;
        reignStart: number;
    };
}

function selectHeader(king: any): string {
    return `${king.name} ${king.reign_start}-${king.reign_end}`;
}

function sortKings(kings: any): any {
    const object = Object.entries(kings).sort(
        ([, a]: any, [, b]: any) => a.reignStart - b.reignStart
    );

    const sorted = [];
    for (const element of object) {
        sorted.push(element[1]);
    }

    return sorted.map((king: any) => {
        return {
            short: king.short,
            name: king.name,
        };
    });
}

function checkData(req: CustomRequest, res: Response, next: NextFunction) {
    const param = req.params.string;

    if (!param || typeof param !== 'string') {
        return res.status(400).json({
            message: 'Érvénytelen azonosító paraméter',
            title: 'Érvénytelen paraméter',
            type: 'error',
        });
    }

    if (!param.includes('|')) {
        return res.status(400).json({
            message: 'Nem megfelelő azonosító formátum',
            title: 'Érvénytelen formátum',
            type: 'error',
        });
    }

    const temp = param.split('|');

    if (temp.length !== 2) {
        return res.status(400).json({
            message: 'Érvénytelen azonosító formátum',
            title: 'Érvénytelen formátum',
            type: 'error',
        });
    }

    const kingName = temp[0]?.trim();
    const reignStart = parseInt(temp[1]!);

    if (!kingName) {
        return res.status(400).json({
            message: 'A király neve kötelező',
            title: 'Hiányzó név',
            type: 'warning',
        });
    }

    if (isNaN(reignStart)) {
        return res.status(400).json({
            message: 'Az uralkodás kezdete érvényes szám kell legyen',
            title: 'Érvénytelen szám',
            type: 'error',
        });
    }

    if (reignStart < 0 || reignStart > 2026) {
        return res.status(400).json({
            message: 'Az uralkodás kezdete kívül esik az érvényes tartományon',
            title: 'Érvénytelen tartomány',
            type: 'warning',
        });
    }

    req.data = {
        kingName,
        reignStart,
    };

    next();
}

function checkKing(req: Request, res: Response, next: NextFunction) {
    const king = req.body;

    if (!king) {
        return res.status(400).json({
            message: 'Hiányzik a kérés törzse',
            title: 'Hiányzó törzs',
            type: 'error',
        });
    }

    const { name, reign_start, reign_end, coronation_place, info } = king;

    if (
        !name ||
        !coronation_place ||
        !info ||
        reign_start === undefined ||
        reign_end === undefined
    ) {
        return res.status(422).json({
            message: 'Hiányoznak kötelező király adatok',
            title: 'Hiányzó mezők',
            type: 'warning',
        });
    }

    if (
        !/^-?\d+$/.test(String(reign_start)) ||
        !/^-?\d+$/.test(String(reign_end))
    ) {
        return res.status(422).json({
            message:
                'Az uralkodási éveknek érvényes egész számoknak kell lenniük',
            title: 'Érvénytelen évek',
            type: 'error',
        });
    }

    const currentYear = new Date().getFullYear();

    if (
        reign_end < 0 ||
        reign_end > currentYear ||
        reign_start < 0 ||
        reign_start > currentYear ||
        reign_start > reign_end
    ) {
        return res.status(422).json({
            title: 'Hibás dátumok',
            message: 'Kérjük, adjon meg érvényes uralkodási éveket.',
            type: 'warning',
        });
    }

    next();
}

app.get('/api/kings/short', async (_, res: Response) => {
    try {
        const kings = (await prisma.kings.findMany()).map((king) => ({
            short: selectHeader(king),
            name: king.name,
            reignStart: king.reign_start,
        }));

        const sorted = sortKings(kings);

        return res.status(200).json(sorted);
    } catch (err) {
        return res.status(500).json({
            message: 'Nem sikerült lekérni a királyokat',
        });
    }
});

app.get('/api/kings/short/:string', async (req: Request, res: Response) => {
    try {
        const string = req.params.string;

        if (!string || typeof string !== 'string') {
            return res.status(400).json({
                message: 'Érvénytelen keresési szöveg',
            });
        }

        const kings = (
            await prisma.kings.findMany({
                where: {
                    name: {
                        contains: string,
                        mode: 'insensitive',
                    },
                },
            })
        ).map((king) => ({
            short: selectHeader(king),
            name: king.name,
            reignStart: king.reign_start,
        }));

        const sorted = sortKings(kings);

        return res.status(200).json(sorted);
    } catch (err) {
        return res.status(500).json({
            message: 'Nem sikerült keresni a királyok között',
        });
    }
});

app.get('/api/kings/:string', async (req: Request, res: Response) => {
    try {
        const param = req.params.string;

        if (!param || typeof param !== 'string') {
            return res.status(400).json({
                message: 'Érvénytelen királynév',
            });
        }

        const king = await prisma.kings.findMany({
            where: {
                name: {
                    equals: param,
                    mode: 'insensitive',
                },
            },
        });

        if (king.length === 0) {
            return res.status(404).json({
                message: 'A király nem található',
            });
        }

        return res.status(200).json(king);
    } catch (err) {
        return res.status(500).json({
            message: 'Nem sikerült lekérni a királyt',
        });
    }
});

app.put(
    '/api/kings/:string',
    checkData,
    checkKing,
    async (req: CustomRequest, res: Response) => {
        try {
            const { kingName, reignStart } = req.data!;

            const king = req.body;

            const updated = await prisma.kings.updateMany({
                where: {
                    AND: [
                        {
                            name: {
                                equals: kingName,
                                mode: 'insensitive',
                            },
                        },
                        {
                            reign_start: reignStart,
                        },
                    ],
                },
                data: {
                    name: king.name,
                    reign_start: parseInt(String(king.reign_start)),
                    reign_end: parseInt(String(king.reign_end)),
                    coronation_place: king.coronation_place,
                    info: king.info,
                },
            });

            if (updated.count === 0) {
                return res.status(404).json({
                    message: 'A király nem található',
                    title: 'Nem található',
                    type: 'error',
                });
            }

            return res.status(200).json({
                message: 'A király sikeresen frissítve',
                title: 'Sikeres frissítés',
                type: 'success',
            });
        } catch (err) {
            return res.status(500).json({
                message: 'Nem sikerült frissíteni a királyt',
                title: 'Szerverhiba',
                type: 'error',
            });
        }
    }
);

app.delete(
    '/api/kings/:string',
    checkData,
    async (req: CustomRequest, res: Response) => {
        try {
            const { kingName, reignStart } = req.data!;

            const deleted = await prisma.kings.deleteMany({
                where: {
                    AND: [
                        {
                            name: {
                                equals: kingName,
                                mode: 'insensitive',
                            },
                        },
                        {
                            reign_start: reignStart,
                        },
                    ],
                },
            });

            if (deleted.count === 0) {
                return res.status(404).json({
                    message: 'A király nem található',
                    title: 'Nem található',
                    type: 'error',
                });
            }

            return res.status(200).json({
                message: 'A király sikeresen törölve',
                title: 'Sikeres törlés',
                type: 'success',
            });
        } catch (err) {
            return res.status(500).json({
                message: 'Nem sikerült törölni a királyt',
                title: 'Szerverhiba',
                type: 'error',
            });
        }
    }
);

app.post(
    '/api/kings/create',
    checkKing,
    async (req: Request, res: Response) => {
        try {
            const king = req.body;

            const existing = await prisma.kings.findFirst({
                where: {
                    AND: [
                        {
                            name: {
                                equals: king.name,
                                mode: 'insensitive',
                            },
                        },
                        {
                            reign_start: parseInt(String(king.reign_start)),
                        },
                    ],
                },
            });

            if (existing) {
                return res.status(409).json({
                    message: 'Már létezik király ezzel az uralkodási kezdettel',
                    title: 'Duplikált király',
                    type: 'warning',
                });
            }

            const createdKing = await prisma.kings.create({
                data: {
                    name: king.name,
                    reign_start: parseInt(String(king.reign_start)),
                    reign_end: parseInt(String(king.reign_end)),
                    coronation_place: king.coronation_place,
                    info: king.info,
                },
            });

            return res.status(201).json({
                message: 'A király sikeresen létrehozva',
                title: 'Sikeres létrehozás',
                type: 'success',
                name: createdKing.name,
            });
        } catch (err) {
            return res.status(500).json({
                message: 'Nem sikerült létrehozni a királyt',
                title: 'Szerverhiba',
                type: 'error',
            });
        }
    }
);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
