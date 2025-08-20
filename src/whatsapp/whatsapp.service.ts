// src/whatsapp/whatsapp.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';

@Injectable()
export class WhatsappService {
  private twilioClient: Twilio;

  constructor(private configService: ConfigService) {
    const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');

    if (!accountSid || !authToken) {
        throw new Error('Twilio credentials are not defined in .env file.');
    }

    this.twilioClient = new Twilio(accountSid, authToken);
  }

  async sendMessage(to: string, body: string) {
    const from = this.configService.get<string>('TWILIO_PHONE_NUMBER');
    if (!from || !to) {
        console.error('Twilio "from" or "to" phone number is missing.');
        return;
    }
    
    try {
      await this.twilioClient.messages.create({
        from: `whatsapp:${from}`,
        to: `whatsapp:${to}`,
        body,
      });
      console.log(`WhatsApp message sent to ${to}`);
    } catch (error) {
      console.error('Error sending WhatsApp message:', error);
    }
  }
}