import { z } from 'zod';

const restrictedDomains = [
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'yahoo.com',
  'outlook.com',
  'icloud.com',
  'aol.com',
  'protonmail.com',
  'zoho.com',
  'gmx.com',
  'yandex.com',
  'yandex.ru',
  'yandex.kz',
  'yandex.ua',
  'yandex.by',
  'mail.com',
  'me.com',
  'msn.com',
  'live.com',
  'qq.com',
  'ymail.com',
  'inbox.com',
  'rocketmail.com',
  'hey.com',
  'tutanota.com',
  'fastmail.com',
  'hushmail.com',
  'runbox.com',
  'posteo.net',
  'mail.ru',
  'bk.ru',
  'list.ru',
  'inbox.ru',
  'rambler.ru',
  '126.com',
  '163.com',
  'sina.com',
  'sohu.com',
  'tom.com',
  '21cn.com',
  'yeah.net',
  'foxmail.com',
  'web.de',
  'freenet.de',
  't-online.de',
  'orange.fr',
  'laposte.net',
  'neuf.fr',
  'wanadoo.fr',
  'virgilio.it',
  'libero.it',
  'tiscali.it',
  'alice.it',
  'seznam.cz',
  'centrum.cz',
  'volny.cz',
  'bigmir.net',
  'ukr.net',
  'abv.bg',
  'mail.bg',
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'temp-mail.org',
  'dispostable.com',
  'yopmail.com',
  'getnada.com',
  'sharklasers.com',
  'spamgourmet.com',
  'fakeinbox.com',
  'trashmail.com',
  'mytemp.email',
  'throwawaymail.com',
  'maildrop.cc',
  'mohmal.com',
  'emailtmp.com',
  'mailcatch.com',
  'tempinbox.com'
];

export const CompanyEmail = z.object({
  email: z
    .string()
    .email()
    .refine(
      email => {
        const domain = email.split('@')[1];
        return !restrictedDomains.includes(domain);
      },
      {
        message: 'Only company emails are allowed'
      }
    )
});

export type CompanyEmail = z.infer<typeof CompanyEmail>;
