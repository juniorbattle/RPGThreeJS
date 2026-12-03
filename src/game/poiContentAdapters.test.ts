import { describe, expect, it } from 'vitest';
import { createInitialState, migrateState } from './store';
import { createPoiChestAdapter, poiCombatPayload, APPROVED_POI_CHESTS } from './poiContentAdapters';
import { createPlateauRunState, enterPoi, getRunNode } from './runSystem';
import { PLATEAU_REGISTRY } from '../campaign/plateaux/PlateauRegistry';
import { getItemCategory } from './catalog';
import { anyCombatConfig } from './playableContent';

describe('approved POI content owner adapters',()=>{
  it.each(['lion','bear','dragon','scorpion','finale'] as const)('gives every optional fight of the %s route a tactical formation',plateauId=>{
    const run=createPlateauRunState(plateauId,20261203);
    const optional=PLATEAU_REGISTRY.find(p=>p.id===plateauId)!.campaign!.topology.optionalPois.filter(poi=>poi.combat);
    for(const poi of optional){
      const node=getRunNode(run,poi.id);expect(node,poi.id).toBeTruthy();
      expect(anyCombatConfig(node!.contentId),`${poi.id} → ${node!.contentId}`).toBeTruthy();
    }
  });
  it.each(['bear','dragon','scorpion','finale'] as const)('opens each %s chest the player stands on, once',plateauId=>{
    const chests=APPROVED_POI_CHESTS.filter(chest=>chest.nodeId.startsWith(`${plateauId}-`));
    for(const chest of chests){
      const state=createInitialState();state.run=createPlateauRunState(plateauId,20261203);
      // Walk onto it from its first neighbour, as the map does: the prerequisites resolved, then enter the chest.
      const poi=PLATEAU_REGISTRY.flatMap(p=>p.campaign?.topology.optionalPois ?? []).find(p=>p.id===chest.nodeId)!;
      const done=[...new Set([...poi.prerequisiteResolved,poi.edges[0]!])];
      state.resolvedNodeIds.push(...done);state.visitedNodeIds.push(...done);state.run.visitedNodeIds.push(...done);
      state.run.currentNodeId=poi.edges[0]!;state.currentNodeId=poi.edges[0]!;
      const entered=enterPoi(state,chest.nodeId);
      expect(entered,`${chest.nodeId} can be entered`).not.toBeNull();expect(entered!.activate).toBe(true);
      // A player already standing on a chest that did not open before the fix can activate it again.
      expect(enterPoi(state,chest.nodeId)?.activate,`${chest.nodeId} again`).toBe(true);
      const gold=state.gold;
      expect(createPoiChestAdapter()(state,chest.nodeId),chest.nodeId).not.toBeNull();
      expect(state.gold).toBe(gold+chest.gold);
      expect(state.resolvedNodeIds).toContain(chest.nodeId);
      expect(createPoiChestAdapter()(state,chest.nodeId)).toBeNull();
    }
  });
  it('lists every authored chest of every plateau, so none of them is silently inert (2026-12-03)',()=>{
    const authored=PLATEAU_REGISTRY.flatMap(plateau=>plateau.campaign?.topology.optionalPois ?? []).filter(poi=>poi.chestLoot);
    expect(APPROVED_POI_CHESTS.map(chest=>chest.nodeId)).toEqual(authored.map(poi=>poi.id));
    for(const plateau of ['lion','bear','dragon','scorpion','finale']) expect(APPROVED_POI_CHESTS.filter(chest=>chest.nodeId.startsWith(`${plateau}-`)).length).toBeGreaterThan(0);
    for(const chest of APPROVED_POI_CHESTS) for(const id of Object.keys(chest.items)) expect(getItemCategory(id),`${chest.nodeId}: ${id}`).toBeTruthy();
  });
  it('rejects any chest credit without an actual selected unresolved chest',()=>{
    const state=createInitialState(),before=structuredClone(state);
    for(const node of state.run.graph.nodes)expect(createPoiChestAdapter()(state,node.id)).toBeNull();
    expect(state).toEqual(before);
  });
  it('attributes fixture-authored chest contents only once as usable loot across V6 reload',()=>{
    const state=createInitialState();state.run.currentNodeId='lion-first-trial-event';state.currentNodeId=state.run.currentNodeId;
    const node=getRunNode(state.run)!;
    // Mechanical authoring fixture only; never registered in the production campaign catalogue.
    const adapter=createPoiChestAdapter([{nodeId:node.id,contentId:node.contentId,gold:7,items:{potion:1}}]);
    const gold=state.gold;expect(adapter(state,node.id)).not.toBeNull();
    expect(state.gold).toBe(gold+7);expect(state.run.temporaryLoot.gold).toBe(0);
    expect(state.inventory.consumables.potion).toBe(5);
    const loaded=migrateState(JSON.parse(JSON.stringify(state))),before=structuredClone(loaded);
    expect(adapter(loaded,node.id)).toBeNull();expect(loaded).toEqual(before);
  });
  it('never relabels an ordinary formation as an elite or reopens resolved combat',()=>{
    const state=createInitialState();expect(poiCombatPayload(state,'lion-opening-ambush',true)).toBeNull();
    const config=poiCombatPayload(state,'lion-opening-ambush');expect(config?.id).toBe(getRunNode(state.run,'lion-opening-ambush')!.contentId);
    state.resolvedNodeIds.push('lion-opening-ambush');expect(poiCombatPayload(state,'lion-opening-ambush')).toBeNull();
  });
});
