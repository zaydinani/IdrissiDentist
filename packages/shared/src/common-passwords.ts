/**
 * Bundled list of the most common leaked passwords and their usual stems, normalised to
 * lowercase letters and digits. Checked offline: no password ever leaves the server to be
 * looked up. A buyer can extend it (any list, one entry per line, same normalisation).
 */
const LIST = `
123456 1234567 12345678 123456789 1234567890 12345678910 123123 123321 1234 12345 111111 000000
654321 666666 696969 777777 888888 987654321 987654 112233 121212 131313 159753 147258369 147258
password password1 password12 password123 passw0rd p4ssw0rd passwort motdepasse motdepasse123
qwerty qwerty123 qwertyuiop qwertyui azerty azertyuiop azerty123 asdfgh asdfghjkl zxcvbnm
abc123 abcdef abcd1234 a1b2c3 aaaaaa iloveyou iloveyou1 jetaime jetaime123 loveyou lovely
welcome welcome1 welcome123 bienvenue letmein letmein1 login admin admin123 administrator
root toor user guest default changeme secret secret123 test test123 testing demo demo123
monkey dragon master master123 shadow sunshine princess football baseball soccer basketball
superman batman spiderman starwars pokemon naruto michael jessica charlie daniel thomas
hello hello123 freedom whatever trustno1 ninja mustang access flower flowers hottie
computer internet google samsung iphone android apple microsoft windows linux
summer winter spring autumn monday friday january december
morocco maroc maroc123 tanger tangier tangiers casablanca rabat marrakech fes agadir tetouan
allah bismillah inshallah hamdoulah mohamed mohammed ahmed youssef fatima khadija amina
salma imane hamza omar karim meryem nadia sara yassine
doctor docteur dentist dentiste dental clinic clinique cabinet cabinetdentaire sante health
smile sourire tooth teeth dent dents reception accueil
qazwsx qazwsxedc 1q2w3e4r 1q2w3e4r5t zaq12wsx 1qaz2wsx q1w2e3r4 q1w2e3r4t5y6
superpassword strongpassword mypassword newpassword yourpassword passpass
`;

export const COMMON_PASSWORDS: ReadonlySet<string> = new Set(
  LIST.split(/\s+/)
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean),
);
