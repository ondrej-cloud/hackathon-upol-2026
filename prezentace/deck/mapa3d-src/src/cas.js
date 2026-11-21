/* Čas noci společný jádru a scénám: osa 16:00 až 8:00, noc v běhu ('beh') jde 17:00–7:00 a pak znovu. */
export const SEKUND_NA_HODINU = 0.5;    /* noc 17:00–7:00 trvá 7 s (bylo 21 s, na prezentaci moc pomalé) */
export const NOC_OD = 16;
export const NOC_DELKA = 16;
export const noc = h => (((h - NOC_OD) % 24) + 24) % 24;     /* hodina → hodin od 16:00 */
export const zNoci = n => (n + NOC_OD) % 24;
