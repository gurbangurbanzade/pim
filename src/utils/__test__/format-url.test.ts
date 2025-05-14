import { formatUrl } from '../url';

describe('formatUrl', () => {
  const baseUrl = 'https://api.example.com';

  test('Temel URL oluşturma (parametresiz)', () => {
    expect(formatUrl(baseUrl, '/users')).toBe('https://api.example.com/users');
  });

  test('Path parametresi değiştirme', () => {
    expect(formatUrl(baseUrl, '/users/:id', { id: 123 })).toBe(
      'https://api.example.com/users/123'
    );
  });

  test('Query parametresi ekleme', () => {
    expect(formatUrl(baseUrl, '/users', { role: 'admin' })).toBe(
      'https://api.example.com/users?role=admin'
    );
  });

  test('Hem path hem query parametreleri', () => {
    expect(formatUrl(baseUrl, '/users/:id', { id: 123, role: 'admin' })).toBe(
      'https://api.example.com/users/123?role=admin'
    );
  });

  test('Eksik path parametresi olduğunda path değişmeden kalmalı', () => {
    expect(formatUrl(baseUrl, '/users/:id')).toBe(
      'https://api.example.com/users/:id'
    );
  });

  test('Boş query parametresi olursa URL değişmemeli', () => {
    expect(formatUrl(baseUrl, '/users', {})).toBe(
      'https://api.example.com/users'
    );
  });

  test('Boş path parametresi olursa URL değişmemeli', () => {
    expect(formatUrl(baseUrl, '/users/:id', { id: '' })).toBe(
      'https://api.example.com/users/'
    );
  });

  test('Query parametreleri özel karakterler içermeli', () => {
    expect(formatUrl(baseUrl, '/users', { name: 'Ali+Veli' })).toBe(
      'https://api.example.com/users?name=Ali%2BVeli'
    );
  });

  test('Boş params objesi verilirse sadece temel URL dönmeli', () => {
    expect(formatUrl(baseUrl, '/users', {})).toBe(
      'https://api.example.com/users'
    );
  });

  test('Büyük/küçük harf farkı olan query parametreleri', () => {
    expect(formatUrl(baseUrl, '/users', { Role: 'Admin', role: 'User' })).toBe(
      'https://api.example.com/users?Role=Admin&role=User'
    );
  });

  test('Tamamen boş giriş verilirse sadece base URL dönmeli', () => {
    expect(formatUrl(baseUrl, '')).toBe('https://api.example.com');
  });

  test('Sayı içeren path ve query parametreleri', () => {
    expect(formatUrl(baseUrl, '/users/:id', { id: 42, page: 2 })).toBe(
      'https://api.example.com/users/42?page=2'
    );
  });

  test('Boolean değerler query string içinde doğru formatta olmalı', () => {
    expect(formatUrl(baseUrl, '/users', { active: true })).toBe(
      'https://api.example.com/users?active=true'
    );
    expect(formatUrl(baseUrl, '/users', { active: false })).toBe(
      'https://api.example.com/users?active=false'
    );
  });

  test('Query parametreleri alfabetik sıralı gelmeli mi?', () => {
    expect(formatUrl(baseUrl, '/users', { b: '2', a: '1' })).toBe(
      'https://api.example.com/users?a=1&b=2'
    );
  });

  test('Özel karakter içeren path parametreleri', () => {
    expect(formatUrl(baseUrl, '/users/:id', { id: 'üöçşğ' })).toBe(
      'https://api.example.com/users/%C3%BC%C3%B6%C3%A7%C5%9F%C4%9F'
    );
  });

  test('Boş bir `params` objesi verilirse URL değişmemeli', () => {
    expect(formatUrl(baseUrl, '/users', {})).toBe(
      'https://api.example.com/users'
    );
  });

  test("Base URL'nin '/' ile bitmesi fark yaratmamalı", () => {
    expect(formatUrl('https://api.example.com/', '/users')).toBe(
      'https://api.example.com/users'
    );
  });

  test('URL zaten query parametre içeriyorsa üzerine eklenmeli', () => {
    expect(formatUrl(baseUrl, '/users?sort=desc', { page: 2 })).toBe(
      'https://api.example.com/users?sort=desc&page=2'
    );
  });

  test('Büyük path değişiklikleri', () => {
    expect(formatUrl(baseUrl, '/api/:id/details', { id: 'xyz' })).toBe(
      'https://api.example.com/api/xyz/details'
    );
  });

  test('Undefined parametreler verildiğinde hata fırlatmamalı', () => {
    expect(() =>
      formatUrl(baseUrl, '/users/:id', { id: undefined as unknown as string })
    ).not.toThrow();
  });
});
