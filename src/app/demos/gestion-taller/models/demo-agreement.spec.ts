import { AGREEMENT_CATEGORIES, attachmentText, createAgreementExamples, emptyAgreementDraft, normalizeAgreement, parseAgreementStore, readAgreementAttachment } from './demo-agreement';

describe('Demo agreements',()=>{
  it('creates ten valid examples, two for each category, with attached fictional documents',()=>{
    const store=createAgreementExamples();
    expect(store.agreements).toHaveLength(10);
    for(const category of AGREEMENT_CATEGORIES) expect(store.agreements.filter(a=>a.categoria===category)).toHaveLength(2);
    expect(store.agreements.filter(a=>a.estado==='Activo')).toHaveLength(7);
    expect(store.agreements.filter(a=>a.attachment)).toHaveLength(3);
    expect(attachmentText(store.agreements[0].attachment!)).toContain('CONVENIO DE DEMOSTRACIÓN');
    expect(parseAgreementStore(store)).toEqual(store);
  });
  it('validates drafts and preserves legitimately empty storage',()=>{
    expect(normalizeAgreement(emptyAgreementDraft())).toBeNull();
    expect(normalizeAgreement({...emptyAgreementDraft(),local:'  Nuevo local  '})?.local).toBe('Nuevo local');
    expect(parseAgreementStore({version:1,nextId:11,agreements:[]})).toEqual({version:1,nextId:11,agreements:[]});
    const store=createAgreementExamples();
    expect(parseAgreementStore({...store,agreements:[...store.agreements,store.agreements[0]]})).toBeNull();
  });
  it('accepts a safe local text document and rejects unsupported formats and oversized files',async()=>{
    const a=await readAgreementAttachment(new File(['Condiciones ficticias.'],'ejemplo.txt',{type:'text/plain'}));
    expect(attachmentText(a)).toBe('Condiciones ficticias.');
    await expect(readAgreementAttachment(new File(['<html>'],'archivo.html',{type:'text/html'}))).rejects.toThrow();
    await expect(readAgreementAttachment(new File([new Uint8Array(512*1024+1)],'grande.pdf',{type:'application/pdf'}))).rejects.toThrow();
  });
});
