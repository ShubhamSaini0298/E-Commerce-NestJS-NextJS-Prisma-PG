/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from "generated/prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        const adapter = new PrismaPg({
            connectionString: process.env.DATABASE_URL,
        })
        super({
            adapter,
            log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error']
        })
    }

    async onModuleInit() {
        await (this as any).$connect();
        console.log("Database connected successfully");
    }

    async onModuleDestroy() {
        await (this as any).$disconnect();
        console.log("Database disconnected successfully");
    }

    async cleanDatabase() {
        if (process.env.NODE_ENV === 'production') {
            throw new Error("Cannot clean database in production environment");
        }


        const models = Reflect.ownKeys(this).filter(
            key => typeof key === 'string' && !key.startsWith('_')
        );

        return Promise.all(
            models.map((modelKey) => {
                if (typeof modelKey === 'string') {
                    return this[modelKey].deleteMany({});
                }
            })
        )
    }
}
