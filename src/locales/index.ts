import { ptBR as ptBRCore } from '@mui/material/locale';
import { ptBR as ptBRDate } from '@mui/x-date-pickers/locales';

// ----------------------------------------------------------------------

const DICT: Record<string, string> = {
  'search.inputLabel': 'Buscar...',
  'actions.create': 'Criar',
  'actions.edit': 'Editar',
  'actions.delete': 'Excluir',
  'actions.print': 'Imprimir',
  'actions.export': 'Exportar',
  'actions.messages.delete': 'Tem certeza que deseja excluir?',
  'filter.active': 'Filtros ativos',
  'messages.success.delete': 'Excluído com sucesso!',
  'messages.error.delete': 'Não foi possível excluir.',
  'system.emptyContent.title': 'Nenhum registro encontrado',
};

const t = (key: string) => DICT[key] ?? key;

export function useTranslate(_ns?: string) {
  return {
    t,
    currentLang: { value: 'pt', systemValue: { ...ptBRCore, ...ptBRDate } },
  };
}

export function formatNumberLocale() {
  return { code: 'pt-BR', currency: 'BRL' };
}
