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
            error: 'Invalid identifier parameter',
        });
    }

    if (!param.includes('|')) {
        return res.status(400).json({
            error: 'Not correct identifier format',
        });
    }

    const temp = param.split('|');

    if (temp.length !== 2) {
        return res.status(400).json({
            error: 'Invalid identifier format',
        });
    }

    const kingName = temp[0]?.trim();
    const reignStart = parseInt(temp[1]!);

    if (!kingName) {
        return res.status(400).json({
            error: 'King name is required',
        });
    }

    if (isNaN(reignStart)) {
        return res.status(400).json({
            error: 'Reign start must be a valid number',
        });
    }

    if (reignStart < 0 || reignStart > 2026) {
        return res.status(400).json({
            error: 'Reign start is out of valid range',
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
            error: 'Request body is missing',
        });
    }

    const {
        name,
        reign_start,
        reign_end,
        coronation_place,
        info,
    } = king;

    if (
        !name ||
        !coronation_place ||
        !info ||
        reign_start === undefined ||
        reign_end === undefined
    ) {
        return res.status(422).json({
            error: 'Missing required king fields',
        });
    }

    if (
        !/^-?\d+$/.test(String(reign_start)) ||
        !/^-?\d+$/.test(String(reign_end))
    ) {
        return res.status(422).json({
            error: 'Reign years must be valid integers',
        });
    }

    next();
}

app.get('/api/kings/short', async (_, res: Response) => {
    try {
        const kings = (await prisma.kings.findMany()).map(
            (king) => ({
                short: selectHeader(king),
                name: king.name,
                reignStart: king.reign_start,
            })
        );

        const sorted = sortKings(kings);

        console.log(sorted);
        return res.status(200).json(sorted);
    } catch (err) {
        return res.status(500).json({
            error: 'Failed to fetch kings',
        });
    }
});

app.get('/api/kings/short/:string', async (req: Request, res: Response) => {
    try {
        const string = req.params.string;

        if (!string || typeof string !== 'string') {
            return res.status(400).json({
                error: 'Invalid search string',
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
            error: 'Failed to search kings',
        });
    }
});

app.get('/api/kings/:string', async (req: Request, res: Response) => {
    try {
        const param = req.params.string;

        if (!param || typeof param !== 'string') {
            return res.status(400).json({
                error: 'Invalid king name',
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
                error: 'King not found',
            });
        }

        return res.status(200).json(king);
    } catch (err) {
        return res.status(500).json({
            error: 'Failed to fetch king',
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
                    reign_start: parseInt(
                        String(king.reign_start)
                    ),
                    reign_end: parseInt(
                        String(king.reign_end)
                    ),
                    coronation_place:
                        king.coronation_place,
                    info: king.info,
                },
            });

            if (updated.count === 0) {
                return res.status(404).json({
                    error: 'King not found',
                });
            }

            return res.status(200).json({
                message: 'King updated successfully',
            });
        } catch (err) {
            return res.status(500).json({
                error: 'Failed to update king',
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
                    error: 'King not found',
                });
            }

            return res.status(200).json({
                message: 'King deleted successfully',
            });
        } catch (err) {
            return res.status(500).json({
                error: 'Failed to delete king',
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
                            reign_start: parseInt(
                                String(king.reign_start)
                            ),
                        },
                    ],
                },
            });

            if (existing) {
                return res.status(409).json({
                    error: 'King already exists with this reign start',
                });
            }

            const createdKing = await prisma.kings.create({
                data: {
                    name: king.name,
                    reign_start: parseInt(
                        String(king.reign_start)
                    ),
                    reign_end: parseInt(
                        String(king.reign_end)
                    ),
                    coronation_place:
                        king.coronation_place,
                    info: king.info,
                },
            });

            return res.status(201).json({
                message: 'King created successfully',
                name: createdKing.name,
            });
        } catch (err) {
            return res.status(500).json({
                error: 'Failed to create king',
            });
        }
    }
);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});