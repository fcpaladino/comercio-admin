import React, { useMemo, useState } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import AddReactionRoundedIcon from '@mui/icons-material/AddReactionRounded';
import { useTheme } from '@mui/material/styles';

// Replace previous static icon maps with the provided emoji catalog.
const emojis_lista = [
  {
    category: 'alimento',
    items: [
      '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍍', '🥥', '🥝', '🍅', '🥑', '🥦', '🥬', '🥒', '🌶️', '🌽', '🥕', '🧄', '🧅', '🥔', '🍞', '🥐', '🥖', '🧀', '🥚', '🍳', '🥓', '🥩', '🍗', '🌭', '🍔', '🍟', '🍕', '🌮', '🌯', '🥙', '🥪', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍘', '🍥', '🍡', '🍧', '🍨', '🍦', '🎂', '🍰', '🧁', '🍩', '🍪', '🍫', '🍬', '🍿', '☕', '🍵', '🥤', '🧃', '🍼',
    ],
  },
  { category: 'eletronicos', items: ['⌚', '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '💽', '💾', '💿', '📀', '📷', '📸', '📹', '📺', '📻', '🎧', '🎤', '🔋', '🔌', '💡', '🔦'] },
  { category: 'casa', items: ['🛏️', '🛋️', '🪑', '🚪', '🪞', '🪟', '🧴', '🧹', '🧺', '🧻', '🪣', '🧼', '🪥', '🧽', '🚽', '🚿', '🛁', '🪠', '🪒', '🧸', '🖼️', '🪴', '💡', '🕯️', '🔑', '🧰', '🔨', '🪛'] },
  { category: 'pet', items: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦆', '🦉', '🐺', '🐴', '🐝', '🐛', '🦋', '🐌', '🐞', '🐢', '🐍', '🐙', '🐟', '🐠', '🐬', '🐳', '🐕', '🐈', '🐾', '🦴'] },
  { category: 'papelaria', items: ['✏️', '✒️', '🖊️', '🖌️', '🖍️', '📝', '📖', '📚', '📓', '📔', '📒', '📕', '📗', '📘', '📙', '📄', '📃', '📜', '📑', '🔖', '🏷️', '💼', '📁', '📂', '🗂️', '📅', '📆', '🗒️', '🗓️', '📇', '📈', '📉', '📊', '📋', '📌', '📍', '📎', '📏', '📐', '✂️', '🗃️', '🗄️', '🗑️'] },
  { category: 'esportes', items: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🥅', '🏒', '🏑', '🥍', '🏏', '🥊', '🥋', '🎽', '🛹', '🛷', '⛸️', '🥌', '🎿', '🏂', '🏋️', '🤼', '🤸', '⛹️', '🤺', '🤾', '🏌️', '🏇', '🚴', '🚵', '🧗', '🏊', '🤽', '🚣', '🧘', '🏆', '🥇', '🥈', '🥉', '🏅'] },
  { category: 'servicos', items: ['🛎️', '🧾', '💳', '🏧', '💼', '🛠️', '🔧', '🔨', '⚙️', '🧰', '📦', '🚚', '🛵', '🏍️', '🚛', '📞', '☎️', '📲', '💬', '📧', '📩', '📨', '🗓️', '⏰', '📍'] },
  { category: 'mercado', items: ['🛒', '🛍️', '🧺', '🍞', '🥖', '🧀', '🥚', '🥛', '🧈', '🥩', '🍗', '🍖', '🍔', '🍟', '🍕', '🍚', '🍝', '🍜', '🍪', '🍫', '🍬', '🧃', '🥤', '🧴', '🧻', '🧼', '🪥', '🧽', '🧹', '🗑️', '🥫'] },
  { category: 'outros', items: ['🎁', '🎈', '🎀', '💎', '🔔', '🗝️', '❤️', '⭐', '✨', '🔥', '💥', '✅', '❌', '⚠️', '🚀', '🌟', '☀️', '🌙', '☁️', '⚡', '❄️', '☔', '🌈', '📌', '🔒', '🔓', '♻️', '🆕', '🆒', '🛑', '⭕', '🔵', '🟢', '🟡', '🟠', '🔴', '🟣', '⚫', '⚪', '🟤'] },
  { category: 'farmacia_medicamentos', items: ['💊', '💉', '🩹', '🩺', '🌡️', '🧪', '🧫', '🧬', '⚕️', '🏥', '🚑', '🛌', '😷', '🤒', '🤕'] },
  { category: 'farmacia_higiene', items: ['🧴', '🧼', '🪥', '🧽', '🚿', '🛁', '🧻', '🪒', '🧷'] },
  { category: 'fashion_roupas', items: ['👕', '👚', '👖', '🩳', '🩲', '👔', '👗', '👙', '🧥'] },
  { category: 'fashion_calcados', items: ['👠', '👡', '👢', '👞', '👟', '🥾', '🥿'] },
  { category: 'fashion_acessorios', items: ['🎩', '🧢', '👒', '🎓', '⛑️', '💄', '💍', '💎', '👜', '👝', '🛍️', '🕶️', '👓', '🧣', '🧤', '🧦'] },
];

interface IconOption {
  id: string;
  category: string;
  emoji: string;
}

const formatCategoryLabel = (value: string) =>
  value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

const ICON_OPTIONS: IconOption[] = emojis_lista.flatMap((group) =>
  group.items.map((emoji, index) => ({
    id: `${group.category}-${index}`,
    category: group.category,
    emoji,
  }))
);

interface RHFEmojiSelectProps {
  name: string;
  label?: string;
  helperText?: string;
}

export function RHFEmojiSelect({ name, label = 'Selecione um emoji', helperText }: RHFEmojiSelectProps) {
  const { control, formState } = useFormContext();
  const { field } = useController({ control, name });
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const errors = formState?.errors || null;
  const hasError = !!(errors && errors[name]);

  const selectedEmoji = typeof field.value === 'string' ? field.value : null;

  const filteredIcons = useMemo(() => {
    const byCategory =
      selectedCategory === 'todas'
        ? ICON_OPTIONS
        : ICON_OPTIONS.filter((option) => option.category === selectedCategory);

    if (!searchQuery.trim()) return byCategory;

    const normalized = searchQuery.trim().toLowerCase();
    return byCategory.filter(
      (option) =>
        option.emoji.includes(normalized) ||
        option.category.toLowerCase().includes(normalized) ||
        formatCategoryLabel(option.category).toLowerCase().includes(normalized)
    );
  }, [searchQuery, selectedCategory]);

  const groupedIcons = useMemo(() => {
    if (selectedCategory !== 'todas') {
      return [{ category: selectedCategory, items: filteredIcons }];
    }

    return emojis_lista
      .map((group) => ({
        category: group.category,
        items: filteredIcons.filter((option) => option.category === group.category),
      }))
      .filter((group) => group.items.length > 0);
  }, [filteredIcons, selectedCategory]);

  const handleSelectIcon = (emoji: string) => {
    field.onChange(emoji);
    setOpenDialog(false);
  };

  const handleRemoveIcon = () => field.onChange(null);

  return (
    <FormControl fullWidth error={hasError}>
      <Stack spacing={1}>
        <TextField
          fullWidth

          value=""
          InputProps={{
            readOnly: true,
            startAdornment: (
              <InputAdornment position="start">
                <Box sx={{ fontSize: 22, lineHeight: 1 }}>{selectedEmoji ?? ' '}</Box>
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                {selectedEmoji ? (
                  <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Mudar emoji">
                      <IconButton size="small" onClick={() => setOpenDialog(true)} color="primary">
                        <EditRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remover emoji">
                      <IconButton size="small" onClick={handleRemoveIcon} color="error">
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                ) : (
                  <Tooltip title="Selecionar emoji">
                    <IconButton size="small" onClick={() => setOpenDialog(true)} color="primary">
                      <AddReactionRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </InputAdornment>
            ),
          }}
        />

        {hasError && <FormHelperText error>{errors[name]?.message as string}</FormHelperText>}
        {!hasError && helperText && <FormHelperText>{helperText}</FormHelperText>}
      </Stack>

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            height: isMobile ? '100dvh' : 680,
            maxHeight: isMobile ? '100dvh' : 'calc(100dvh - 64px)',
            overflow: 'hidden',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>Selecione um emoji</DialogTitle>

        <DialogContent
          sx={{
            pt: 1.5,
            overflowY: 'auto',
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(0,0,0,0.18) transparent',
            '&::-webkit-scrollbar': { width: 6, height: 6 },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: 'rgba(0,0,0,0.18)',
              borderRadius: 999,
            },
            '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Pesquisar por categoria (ex: pet, mercado, fashion)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ mb: 2 }}
            InputProps={{
              startAdornment: <InputAdornment position="start">🔎</InputAdornment>,
            }}
          />

          <Stack direction="row" spacing={1} sx={{ mb: 2, overflowX: 'auto', pb: 0.5, scrollbarWidth: 'thin', '&::-webkit-scrollbar': { height: 5 }, '&::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(0,0,0,0.16)', borderRadius: 999 }, '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' } }}>
            <Button
              onClick={() => setSelectedCategory('todas')}
              variant={selectedCategory === 'todas' ? 'contained' : 'outlined'}
              size="small"
              sx={{ textTransform: 'none', flexShrink: 0 }}
            >
              Todas
            </Button>
            {emojis_lista.map((group) => (
              <Button
                key={group.category}
                onClick={() => setSelectedCategory(group.category)}
                variant={selectedCategory === group.category ? 'contained' : 'outlined'}
                size="small"
                sx={{ textTransform: 'none', flexShrink: 0 }}
              >
                {formatCategoryLabel(group.category)}
              </Button>
            ))}
          </Stack>

          <Stack spacing={2} sx={{ maxHeight: isMobile ? 'calc(100dvh - 245px)' : 420, overflowY: 'auto', pr: 0.5, scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,0,0,0.16) transparent', '&::-webkit-scrollbar': { width: 6 }, '&::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(0,0,0,0.16)', borderRadius: 999 }, '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' } }}>
            {groupedIcons.length > 0 ? (
              groupedIcons.map((group) => (
                <Box key={group.category}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, mb: 1, display: 'block' }}>
                    {formatCategoryLabel(group.category)}
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))', gap: 1 }}>
                    {group.items.map((option) => (
                      <Box
                        key={option.id}
                        onClick={() => handleSelectIcon(option.emoji)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          height: 44,
                          border: '1px solid #e0e0e0',
                          borderRadius: 1,
                          cursor: 'pointer',
                          backgroundColor: '#fff',
                          fontSize: 28,
                          transition: 'transform .15s ease, border-color .15s ease, background-color .15s ease',
                          '&:hover': { borderColor: 'primary.main', backgroundColor: 'action.hover', transform: 'scale(1.06)' },
                        }}
                        title={formatCategoryLabel(group.category)}
                      >
                        {option.emoji}
                      </Box>
                    ))}
                  </Box>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                Nenhum emoji encontrado para essa busca.
              </Typography>
            )}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenDialog(false)} color="inherit">Cancelar</Button>
        </DialogActions>
      </Dialog>
    </FormControl>
  );
}
