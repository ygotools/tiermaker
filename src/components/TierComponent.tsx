import React, { useRef } from 'react';
import { useDrop } from 'react-dnd';
import TierItem, { type TierKeyboardAction } from './TierItem';
import { Tier, Deck, type DeckDragItem } from '../types';
import { useI18n } from '../i18n';
import { TIER_COLORS } from '../tierColors';

type TierComponentProps = {
  tier: Tier;
  tierIndex: number;
  moveDeck: (
    dragIndex: number,
    hoverIndex: number,
    dragTierIndex: number,
    hoverTierIndex: number,
    deckId?: string,
  ) => void;
  moveDeckFromAvailableDecks: (deck: Deck, hoverTierIndex: number, hoverIndex?: number) => void;
  moveDeckToAvailableDecks: (deck: Deck, sourceTierIndex: number, hoverIndex?: number) => void;
  moveTierDeckByKeyboard: (deck: Deck, tierIndex: number, action: TierKeyboardAction) => void;
  focusedDeckId: string | null;
}

const TierComponent: React.FC<TierComponentProps> = ({
  tier,
  tierIndex,
  moveDeck,
  moveDeckFromAvailableDecks,
  moveDeckToAvailableDecks,
  moveTierDeckByKeyboard,
  focusedDeckId,
}) => {
  const i18n = useI18n();
  const tierDropRef = useRef<HTMLDivElement>(null);
  const [, tierDrop] = useDrop<DeckDragItem>({
    accept: 'deck',
    drop: (item, monitor) => {
      if (monitor.didDrop()) {
        return;
      }

      if (item.tierIndex === -1) { // AvailableDecksからのドロップ
        moveDeckFromAvailableDecks(item.deck, tierIndex);
      } else if (item.tierIndex !== tierIndex) {
        moveDeck(item.index, tier.decks.length, item.tierIndex, tierIndex, item.deck.id);
      } else if (tier.decks.length === 0) {
        moveDeck(item.index, 0, item.tierIndex, tierIndex, item.deck.id);
      }
    },
  });
  tierDrop(tierDropRef);

  return (
    <div
      className="tier mb-3 flex w-full flex-col gap-2 md:flex-row md:gap-3 export-md:flex-row"
      data-tier-index={tierIndex}
      ref={tierDropRef}
    >
      <div
        className="tier-label flex h-8 w-full items-center justify-center rounded-md text-lg font-bold text-white md:h-auto md:min-h-[92px] md:w-24 md:shrink-0 md:self-stretch export-md:w-24"
        style={{ backgroundColor: TIER_COLORS[tierIndex] ?? TIER_COLORS[TIER_COLORS.length - 1] }}
      >
        {tier.name}
      </div>
      <div role="list" className="flex min-w-0 flex-1 flex-wrap content-start gap-2">
        {tier.decks.map((deck, index) => (
          <TierItem
            key={deck.id}
            deck={deck}
            index={index}
            tierIndex={tierIndex}
            tierName={tier.name}
            tierDeckCount={tier.decks.length}
            moveDeck={moveDeck}
            moveDeckFromAvailableDecks={moveDeckFromAvailableDecks}
            moveDeckToAvailableDecks={moveDeckToAvailableDecks}
            moveTierDeckByKeyboard={moveTierDeckByKeyboard}
            focusedDeckId={focusedDeckId}
          />
        ))}
        {tier.decks.length === 0 && (
          <div className="w-full">
            <div className="empty-placeholder flex min-h-[92px] w-full items-center justify-center rounded-md border border-dashed border-white/20 px-4 text-center text-sm text-gray-400">
              {i18n.t('tier.emptyPlaceholder')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TierComponent;
