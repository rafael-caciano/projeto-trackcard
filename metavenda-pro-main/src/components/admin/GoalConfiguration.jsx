import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Save, Upload, Loader2, ImageIcon, Zap } from 'lucide-react';

const HOURS = Array.from({ length: 12 }, (_, i) => i + 11); // 11 até 22

export default function GoalConfiguration({ stores, onGoalsChange }) {
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [hourlyValues, setHourlyValues] = useState(
    Object.fromEntries(HOURS.map(h => [h, '']))
  );
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [extractedStores, setExtractedStores] = useState([]); // [{name, hours: {11: val, 12: val...}}]
  const [selectedExtractedStore, setSelectedExtractedStore] = useState('');
  const [launchAllLoading, setLaunchAllLoading] = useState(false);
  const [launchAllDate, setLaunchAllDate] = useState('');
  const [launchAllResult, setLaunchAllResult] = useState(null); // {success: n, skipped: [...]}


  useEffect(() => {
    loadGoals();
  }, []);

  // Deleta IDs em lotes sequenciais para evitar rate limit
  const deleteInBatches = async (ids, batchSize = 5) => {
    for (let i = 0; i < ids.length; i += batchSize) {
      const batch = ids.slice(i, i + batchSize);
      await Promise.all(batch.map(id => base44.entities.HourlyGoal.delete(id)));
      if (i + batchSize < ids.length) await new Promise(r => setTimeout(r, 300));
    }
  };

  const loadGoals = async () => {
    try {
      const loaded = await base44.entities.HourlyGoal.list();
      setGoals(loaded);
    } catch (err) {
      console.error('Erro ao carregar metas:', err);
    }
  };

  const handleSaveGoals = async (e) => {
    e.preventDefault();
    if (!selectedStoreId || !startDate) return;

    setLoading(true);
    const store = stores.find(s => s.id === selectedStoreId);

    try {
      // Deletar metas existentes para essa loja nessa data
      const existing = await base44.entities.HourlyGoal.filter({ storeId: selectedStoreId, startDate });
      await deleteInBatches(existing.map(g => g.id));

      // Criar metas em bulk para cada hora preenchida (inclui zeros)
      const entries = HOURS.filter(h => hourlyValues[h] !== '' && !isNaN(parseInt(hourlyValues[h])));
      const newGoals = entries.map(hour => ({
        storeId: selectedStoreId,
        storeName: store?.name || '',
        hour,
        quantity: parseInt(hourlyValues[hour]),
        startDate,
        endDate: startDate
      }));
      if (newGoals.length > 0) {
        await base44.entities.HourlyGoal.bulkCreate(newGoals);
      }

      await loadGoals();
      onGoalsChange();

      // Resetar form
      setHourlyValues(Object.fromEntries(HOURS.map(h => [h, ''])));
      setSelectedStoreId('');
      setStartDate('');
    } catch (err) {
      console.error('Erro ao salvar metas:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageLoading(true);
    setExtractedStores([]);
    setSelectedExtractedStore('');

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setImagePreview(file_url);

      // Passo 1: extrair texto bruto da tabela linha por linha
      const rawText = await base44.integrations.Core.InvokeLLM({
        model: "claude_sonnet_4_6",
        prompt: `Olhe com atenção para esta imagem. Ela contém uma tabela de metas horárias.

Transcreva CADA linha de dados da tabela exatamente como está na imagem, no seguinte formato:
NOME_DA_LOJA | valor_11h | valor_12h | valor_13h | valor_14h | valor_15h | valor_16h | valor_17h | valor_18h | valor_19h | valor_20h | valor_21h | valor_22h

REGRAS ABSOLUTAS:
- Copie o nome da loja EXATAMENTE como aparece (sem alterar maiúsculas/minúsculas ou espaços)
- Leia CADA célula individualmente, da esquerda para a direita
- Se um número se repete em células consecutivas, escreva-o TODAS AS VEZES (ex: 5 | 5 | 5 | 8 | 8 — não omita nenhum)
- Se uma célula tem 0, escreva 0
- NÃO some, NÃO interpole, NÃO pule células
- Ignore linhas de TOTAL ou cabeçalho
- Ignore completamente a linha chamada "RJ3"
- Deve haver exatamente 12 valores numéricos por linha (horas 11 a 22)

Retorne SOMENTE as linhas no formato acima, uma por linha, sem explicações.`,
        file_urls: [file_url],
      });

      // Passo 2: estruturar o texto bruto em JSON
      const structured = await base44.integrations.Core.InvokeLLM({
        prompt: `Converta o texto abaixo em JSON estruturado. Cada linha representa uma loja com 12 valores separados por "|".

TEXTO:
${rawText}

REGRAS:
- O primeiro campo de cada linha é o nome da loja
- Os campos 2 a 13 são os valores para as horas 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 respectivamente
- Converta todos os valores para número inteiro
- NÃO altere nenhum valor, copie exatamente o que está no texto
- Se uma linha não tiver exatamente 13 campos (nome + 12 horas), ignore-a

Retorne um JSON com o campo "stores" contendo um array de objetos com "name" (string) e "hours" (objeto com chaves "11" a "22" como strings e valores inteiros).`,
        response_json_schema: {
          type: "object",
          properties: {
            stores: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  hours: { type: "object" }
                }
              }
            }
          }
        }
      });

      setExtractedStores(structured.stores || []);
    } catch (err) {
      console.error('Erro ao processar imagem:', err);
      alert('Erro ao processar imagem. Tente novamente.');
    } finally {
      setImageLoading(false);
    }
  };

  const handleApplyExtracted = () => {
    if (!selectedExtractedStore) return;
    const found = extractedStores.find(s => s.name === selectedExtractedStore);
    if (!found) return;

    const newValues = Object.fromEntries(HOURS.map(h => [h, '']));
    Object.entries(found.hours).forEach(([h, v]) => {
      const hour = parseInt(h);
      if (HOURS.includes(hour)) newValues[hour] = String(v);
    });
    setHourlyValues(newValues);
  };

  const handleLaunchAll = async () => {
    if (!launchAllDate) {
      alert('Selecione uma data para lançar todas as metas.');
      return;
    }
    if (extractedStores.length === 0) {
      alert('Nenhuma loja extraída da imagem.');
      return;
    }
    if (!confirm(`Lançar metas de ${extractedStores.length} lojas para ${new Date(launchAllDate + 'T12:00:00').toLocaleDateString('pt-BR')}?`)) return;

    setLaunchAllLoading(true);
    setLaunchAllResult(null);
    let success = 0;
    const skipped = [];

    try {
      for (const extracted of extractedStores) {
        // Tenta encontrar a loja pelo nome (case insensitive, trim)
        const normalize = (str) => str.replace(/\s+/g, '').toLowerCase();
        const store = stores.find(s => normalize(s.name) === normalize(extracted.name));
        if (!store) {
          skipped.push(extracted.name);
          continue;
        }

        // Deletar metas existentes para essa loja nessa data
        const existing = await base44.entities.HourlyGoal.filter({ storeId: store.id, startDate: launchAllDate });
        await deleteInBatches(existing.map(g => g.id));

        // Criar metas em bulk para cada hora (inclui zeros)
        const hoursEntries = Object.entries(extracted.hours).filter(([, v]) => v !== null && v !== undefined && !isNaN(parseInt(v)));
        const newGoals = hoursEntries
          .map(([h, v]) => ({ hour: parseInt(h), quantity: parseInt(v) }))
          .filter(({ hour }) => HOURS.includes(hour))
          .map(({ hour, quantity }) => ({
            storeId: store.id,
            storeName: store.name,
            hour,
            quantity,
            startDate: launchAllDate,
            endDate: launchAllDate
          }));
        if (newGoals.length > 0) {
          await base44.entities.HourlyGoal.bulkCreate(newGoals);
        }
        success++;
      }

      await loadGoals();
      onGoalsChange();
      setLaunchAllResult({ success, skipped });
    } catch (err) {
      console.error('Erro ao lançar todas as metas:', err);
      alert('Erro ao lançar metas. Verifique o console.');
    } finally {
      setLaunchAllLoading(false);
    }
  };

  const handleDeleteAllForStore = async (storeId, date) => {
    if (!confirm('Excluir todas as metas desta loja nesta data?')) return;
    try {
          const fresh = await base44.entities.HourlyGoal.filter({ storeId, startDate: date });
          await deleteInBatches(fresh.map(g => g.id));
      await loadGoals();
      onGoalsChange();
    } catch (err) {
      console.error('Erro ao excluir metas:', err);
    }
  };

  // Agrupar metas por loja + data
  const groupedGoals = goals.reduce((acc, goal) => {
    const key = `${goal.storeId}__${goal.startDate}`;
    if (!acc[key]) {
      acc[key] = { storeId: goal.storeId, storeName: goal.storeName, date: goal.startDate, hours: [] };
    }
    acc[key].hours.push(goal);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Formulário de configuração */}
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Cadastrar Metas do Dia</CardTitle>
           <p className="text-sm text-muted-foreground">Preencha a meta de cartões para cada hora do dia (11h–22h)</p>
        </CardHeader>
        <CardContent className="space-y-0">
          {/* Upload de imagem */}
          <div className="mb-5 p-4 border border-dashed border-border rounded-lg bg-secondary/30 space-y-3">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-muted-foreground" />
              <p className="text-sm font-medium">Importar metas via imagem (Meta pay)</p>
            </div>
            <p className="text-xs text-muted-foreground">Faça upload da tabela "Meta pay" para preencher automaticamente as metas hora a hora.</p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={imageLoading} />
                <span className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors">
                  {imageLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {imageLoading ? 'Processando...' : 'Selecionar imagem'}
                </span>
              </label>
              {extractedStores.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={selectedExtractedStore}
                    onChange={(e) => setSelectedExtractedStore(e.target.value)}
                    className="px-3 py-2 border border-border rounded-md bg-background text-sm"
                  >
                    <option value="">Selecione a loja da imagem</option>
                    {extractedStores.map(s => (
                      <option key={s.name} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                  <Button type="button" size="sm" variant="outline" onClick={handleApplyExtracted} disabled={!selectedExtractedStore}>
                    Preencher campos
                  </Button>

                  <div className="flex items-center gap-2 border-l border-border pl-3">
                    <input
                      type="date"
                      value={launchAllDate}
                      onChange={(e) => setLaunchAllDate(e.target.value)}
                      className="px-3 py-2 border border-border rounded-md bg-background text-sm"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleLaunchAll}
                      disabled={launchAllLoading || !launchAllDate}
                      className="gap-2 bg-green-600 hover:bg-green-700 text-white"
                    >
                      {launchAllLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                      {launchAllLoading ? 'Lançando...' : 'Lançar todas'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
            {imagePreview && !imageLoading && extractedStores.length > 0 && !launchAllResult && (
              <p className="text-xs text-green-600">✓ {extractedStores.length} lojas extraídas da imagem</p>
            )}
            {launchAllResult && (
              <div className="text-xs space-y-1">
                <p className="text-green-600">✓ {launchAllResult.success} lojas lançadas com sucesso.</p>
                {launchAllResult.skipped.length > 0 && (
                  <p className="text-amber-600">⚠ Não encontradas no sistema: {launchAllResult.skipped.join(', ')}</p>
                )}
              </div>
            )}
          </div>

          <form onSubmit={handleSaveGoals} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Loja</Label>
                <select
                  value={selectedStoreId}
                  onChange={(e) => setSelectedStoreId(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-border rounded-md bg-background text-sm"
                  required
                >
                  <option value="">Selecione uma loja</option>
                  {stores.map(store => (
                    <option key={store.id} value={store.id}>{store.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Data</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
            </div>

            {/* Grade horária */}
            <div>
              <Label className="mb-3 block">Meta por hora</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {HOURS.map(hour => (
                  <div key={hour} className="flex items-center gap-2 p-2 border border-border rounded-lg bg-secondary/40">
                    <span className="text-sm font-semibold w-12 shrink-0 text-primary">{String(hour).padStart(2, '0')}:00</span>
                    <Input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={hourlyValues[hour]}
                      onChange={(e) => setHourlyValues({ ...hourlyValues, [hour]: e.target.value })}
                      className="h-8 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={loading} className="gap-2">
              <Save className="w-4 h-4" />
              {loading ? 'Salvando...' : 'Salvar Metas'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Metas salvas */}
      <Card className="border border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Metas Cadastradas</CardTitle>
          {Object.values(groupedGoals).length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              className="gap-2"
              onClick={async () => {
                if (!confirm('Apagar TODAS as metas cadastradas? Esta ação não pode ser desfeita.')) return;
                try {
                  const fresh = await base44.entities.HourlyGoal.list();
                  await deleteInBatches(fresh.map(g => g.id));
                  await loadGoals();
                  onGoalsChange();
                } catch (err) {
                  console.error('Erro ao apagar metas:', err);
                }
              }}
            >
              <Trash2 className="w-4 h-4" />
              Apagar todas
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {Object.values(groupedGoals).length === 0 ? (
            <p className="text-muted-foreground text-sm">Nenhuma meta cadastrada</p>
          ) : (
            <div className="space-y-4">
              {Object.values(groupedGoals).map(group => (
                <div key={`${group.storeId}__${group.date}`} className="border border-border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <p className="font-medium">{group.storeName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(group.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteAllForStore(group.storeId, group.date)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {group.hours.sort((a, b) => a.hour - b.hour).map(g => (
                      <div key={g.id} className="text-center p-1 bg-secondary rounded text-xs">
                        <p className="font-semibold text-primary">{String(g.hour).padStart(2, '0')}h</p>
                        <p>{g.quantity}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}