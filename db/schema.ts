import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const ledger=sqliteTable('ledger',{userId:text('user_id').primaryKey(),data:text('data').notNull(),revision:integer('revision').notNull().default(0),appliedImports:text('applied_imports').notNull().default('[]')});

export const backups=sqliteTable('backups',{id:integer('id').primaryKey({autoIncrement:true}),userId:text('user_id').notNull(),data:text('data').notNull(),revision:integer('revision').notNull(),createdAt:text('created_at').notNull()});
