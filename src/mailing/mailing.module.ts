// src/mailing/mailing.module.ts

import { MailerModule } from '@nestjs-modules/mailer';
import { Global, Module } from '@nestjs/common'; // <-- Make sure Global is imported
import { ConfigService } from '@nestjs/config';

@Global() // <-- Make sure this decorator is here
@Module({
  imports: [
    MailerModule.forRootAsync({
      useFactory: async (config: ConfigService) => ({
        transport: {
          host: config.get<string>('EMAIL_HOST'),
          secure: true,
          auth: {
            user: config.get<string>('EMAIL_USER'),
            pass: config.get<string>('EMAIL_PASS'),
          },
        },
        defaults: {
          from: `"Amrit Dairy Report" <${config.get('EMAIL_USER')}>`,
        },
      }),
      inject: [ConfigService],
    }),
  ],
})
export class MailingModule {}