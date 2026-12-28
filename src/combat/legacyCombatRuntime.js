import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { UnitFocusController } from './UnitFocusController';
import { tr } from '../i18n/i18n';
import { statusShortCode } from '../i18n/statusCodes';
import { combatGraphicsMessageSchema, combatInitializeMessageSchema } from './protocol';
import { canStartDeployment, normalizeDeploymentLimit, orderDeploymentCandidates } from './deploymentRules';
import { getUnitVisualState } from './unitVisualState';
import { CombatArena } from './arena/CombatArena';
import { setPixelSpriteLight } from './pixel/PixelSpriteMaterial';
import { COMBAT_PRESENTATION } from './combatPresentationConfig.js';
import { VfxSystem } from './vfx/VfxSystem';
import { getVfxPreset } from './vfx/VfxPresets';
import { isVfxSpriteSheetResolved } from './vfx/VfxMissingSheetStandIn';
import { installVfxComposerPanel } from './vfx/CombatVfxComposerPanel';
import { vfxResourceManager } from './vfx/VfxResourceManager';
import { getLabAction } from './vfx/CombatVfxLab';
import { getResolvedCarouselStatusFrame, getStatusIndicatorAsset, getStatusIndicatorEmphasis, getVisibleStatusIndicators, resolveStatusCarousel } from './statusPresentation';
import { skillById as SKILL_MAP } from '../game/skills';
import { getSkillPresentation } from './skillPresentation';
import { describeSkillFacts } from '../game/skillFacts';
import { getBasicAttackVfxPreset } from './vfx/VfxActionRegistry';
import { ACTION_PRESENTATION_TIERS, getActionVisualTier, getActionPresentationTuning } from './combatVfxPresentation';
import { choreographyOf, easeOf, strikerPath } from './signatureChoreography';
import { UNIT_MOTION_PRESETS, beginUnitMotion, cancelUnitMotion, createCanonicalUnitMotionBaseline, isUnitMotionCurrent, onceAsync } from './unitMotion';
import { resolveCombatFeel } from './combatFeel';
import { CombatCameraFeedback, applyAdditiveCameraShake, shakeSampleToUvOffset } from './combatCameraFeedback';
import { installUnitMotionWorkbench } from './UnitMotionWorkbench';
import { COMBAT_RENDER_LAYERS } from './combatRenderLayers';
import { resolveBossIntentVisualState } from './bossIntentPresentation';
import { CombatCameraDirector, shotFor } from './camera/CombatCameraDirector';
import { resolveActionFocus } from './camera/actionFocus';
import { FxEngine } from './fx/FxEngine';
import { FxDirector } from './fx/FxDirector';
import { resolveFxRecipe, withoutGroundMarks } from './fx/fxRecipes';
import { crosierMendFxRecipe, enemyAttackFxRecipe, enemyWeaponFxRecipe, enemyWeaponLaunchSound, hasSkillMoveFx, itemFxRecipe, skillFxRecipe, skillMoveFxRecipe } from './fx/fxSkills';
import { warmSkillFx } from './fx/drawn';
import { resolveStrategicUnitVisual } from './stage/CombatPoseRegistry';
import { isExhausted } from './combatExhaustion';
import { BOSS_ELITE_AP_REGEN, BOSS_HEAVY_COOLDOWN, BOSS_ULTIMATE_COOLDOWN, bossApReserve, bossGuardAp, bossTempoProfile, chargeBreakPercent, chargeBreakThreshold, furyStrikeAllowed, isInFury, settleActionAp } from './combatTempo';
import { resolvePixelSheet, pixelSheetVisibleBounds, PIXEL_PX_PER_UNIT } from './pixel/PixelSpriteSheets';
import { PixelSpriteRig } from './pixel/PixelSpriteMaterial';
import { combatLargeUnitPresenceScale } from './combatPresencePresentation';
import { resolveStatusAnchorY, statusAnchorGap } from './statusAnchorPresentation';
import { renderCombatResult, renderDeploymentCard, renderDeploymentPreview } from './combatShellPresentation';
import { isActionPublished, playActionVfx as playPublishedActionVfx, getPublishedDraft, __devUpdateOverlay, __devClearOverlay, getActiveRegistry } from './vfx/PublishedVfxResolver';
import { combatHudCameraFov, renderCombatActionDock, renderCombatActionPreview, renderCombatObjective, renderCombatSkillRows, renderCombatStatuses, renderCombatTurnOrder, renderCombatUnitCard, selectedCombatAction } from './combatHudPresentation';
import { captureDeploymentFocus, nextCombatCursor, shouldHandleCombatShortcut, shouldPreventCombatWheel } from './combatKeyboard';
import { onReducedMotionChange, prefersReducedMotion } from '../ui/ReducedMotion';
import { plateauFoeFactor, scaleFoeValue } from './plateauScaling';
import { createCombatRandomStreams, mulberry32 } from './combatRandom';
import { CombatAudioEmitter, combatLaunchSound } from './CombatAudio';
import { SIGNATURE_SKILLS, soundWeight } from '../audio/cueTable';
import { sharedStepCue } from './fx/fxSounds';

// ============================= CONFIG & UTILS =============================
const CFG = {
  W:8, D:4, TILE:1.18*COMBAT_PRESENTATION.tacticalArena.scale,
  COL:{ grassA:0x5d7650, grassB:0x536f49, dirt:0x5c4635, stone:0x85877a, stone2:0x646b66,
        water:0x2f6fa6, wood:0x574029, sky1:0x2a3a6a, sky2:0xe9a86a, move:0xb5c6ad, foe:0xd88461, ally:0x94bdd2, path:0xe4d294 }
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const easeOutCubic=p=>1-Math.pow(1-p,3);
const easeInOut=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
const {visual:rnd,tactical:tacticalRnd}=createCombatRandomStreams(20260615);
const rint=(a,b)=>Math.floor(rnd(a,b+1));
const byId=id=>document.getElementById(id);
const dom={ ui:byId('ui'), turnbar:byId('turnbar'), hint:byId('hint'), panel:byId('panel'),
  menu:byId('menu'), skillmenu:byId('skillmenu'), actionPreview:byId('action-preview'), log:byId('log'), help:byId('help'),
  objective:byId('objective'), settingsBtn:byId('settings-btn'), settings:byId('settings'),
  fx:byId('fx'), banner:byId('banner'), loading:byId('loading'), tutorial:byId('tutorial'), bossTutorial:byId('boss-tutorial') };
const campaignParams=new URLSearchParams(location.search);
const CAMPAIGN_MODE=campaignParams.get('campaign')==='1'&&window.parent!==window;
const CHARACTER_SYSTEM_V2_QA=import.meta.env.DEV&&campaignParams.get('charv2qa')==='1';
let QA_ENABLED=import.meta.env.DEV&&!CAMPAIGN_MODE&&campaignParams.get('qa')==='1';
let MOTION_QA_ENABLED=false;
let GRID_DEBUG_ENABLED=false;
let QA_FULL_AP=false;
let QA_DEPLOY_ALL=false;
let COMBAT_ID='standalone';
const combatAudio=new CombatAudioEmitter(message=>window.parent.postMessage(message,location.origin));
let soundAction=null;
function combatCue(id,phase='',target=''){ combatAudio.cue(id,soundAction?`${soundAction}:${phase}:${target}`:undefined); }
let COMBAT_SCENE_ID='forest_route';
// DEV: ?scene=<arena id> previews another arena in the standalone combat.
if(import.meta.env.DEV&&new URLSearchParams(location.search).get('scene'))COMBAT_SCENE_ID=new URLSearchParams(location.search).get('scene');
let COMBAT_OBJECTIVE='Vaincre tous les ennemis.';
// Set 1.18.0 challenge, as declared by the campaign: this runtime refuses items and counts rounds; RunSystem decides the prime.
let COMBAT_CHALLENGE=null;
// Set 1.19.0: the stationary guardians are fought in two waves; every other fight keeps one.
let COMBAT_WAVES=1;
// Set 1.20.0 (COMBAT_AND_VFX): the final fight's later phases, and the clan supports RunSystem derived for a final-act
// fight. Both static for the fight; the current phase and the supports used are never saved.
let COMBAT_PHASES=[];
let COMBAT_SUPPORTS=[];
const itemsForbidden=()=>Boolean(COMBAT_CHALLENGE&&COMBAT_CHALLENGE.kind==='no_items');
let COMBAT_LABEL='Combat tactique';
let COMBAT_REWARDS=null;
let MAX_PLAYER_UNITS=4;
let CAMPAIGN_SQUAD=[];
let CAMPAIGN_INVENTORY={};
let PREFERRED_UNIT_IDS=[];
let IS_BOSS_COMBAT=false;
let BOSS_SPAWNED=false;
let ENCOUNTER_ENEMY_VISUAL_IDS=[];
let ENCOUNTER_BOSS_VISUAL_ID='';
let ENCOUNTER_ESCORT_VISUAL_IDS=[];
// DEV: ?boss=<combat id>:<visual id> or ?foes=<visual id,…> faces a real opponent in the standalone combat.
if(QA_ENABLED&&campaignParams.get('boss')){ IS_BOSS_COMBAT=true; [COMBAT_ID,ENCOUNTER_BOSS_VISUAL_ID='']=campaignParams.get('boss').split(':'); }
if(QA_ENABLED&&campaignParams.get('foes'))ENCOUNTER_ENEMY_VISUAL_IDS=campaignParams.get('foes').split(',');
const SCENE_AMBIENCE={
  forest_route:{fog:0x52635c,density:0.012,count:96,color:0xf3d983,size:0.082,opacity:0.5,area:[9.2,5.1],y:[0.28,3.55],rise:[0.05,0.15],drift:0.34,glow:0.1,glowColor:0xd8f0a8,mistColor:0xb9d7bd,mistOpacity:0.16,rayColor:0xf3d29a,rayOpacity:0.09},
  bois_clair_burning:{fog:0x5a3c32,density:0.014,count:132,color:0xffa24f,size:0.09,opacity:0.62,area:[9.6,5.5],y:[0.16,4.4],rise:[0.14,0.38],drift:0.52,glow:0.22,glowColor:0xff8136,mistColor:0x8b5f46,mistOpacity:0.2,rayColor:0xff9a3f,rayOpacity:0.15},
  lion_sanctum:{fog:0x4d445e,density:0.011,count:118,color:0xf7d98d,size:0.084,opacity:0.56,area:[9.1,5.2],y:[0.24,3.9],rise:[0.06,0.19],drift:0.28,glow:0.2,glowColor:0xd9b86a,mistColor:0xd3b978,mistOpacity:0.17,rayColor:0xffe1a1,rayOpacity:0.12},
  // The Bear's arenas: wind-driven snow on the pass and the terrace (negative rise: it falls), dust lit by the torches in the galleries.
  bear_mountain_pass:{fog:0xa3b1c2,density:0.01,count:150,color:0xf4f8ff,size:0.07,opacity:0.5,area:[9.4,5.4],y:[0.1,4.6],rise:[-0.55,-0.3],drift:0.6,wind:0.9,glow:0.05,glowColor:0xdfe8ff,mistColor:0xe8eef6,mistOpacity:0.1,rayColor:0xf4f6ff,rayOpacity:0.03},
  bear_mine_galleries:{fog:0x1a1714,density:0.014,count:70,color:0xd9b080,size:0.06,opacity:0.4,area:[9.0,5.0],y:[0.2,3.6],rise:[0.03,0.09],drift:0.22,glow:0.07,glowColor:0xd98a3a,mistColor:0x4a4038,mistOpacity:0.16,rayColor:0xffb070,rayOpacity:0},
  bear_hall_terrace:{fog:0x9eacbd,density:0.01,count:100,color:0xf4f8ff,size:0.065,opacity:0.45,area:[9.2,5.2],y:[0.1,4.4],rise:[-0.42,-0.24],drift:0.45,wind:0.5,glow:0.05,glowColor:0xdfe8ff,mistColor:0xe8eef6,mistOpacity:0.08,rayColor:0xf4f6ff,rayOpacity:0.03},
  // The Dragon's arenas: grass seeds on the wind over the terraces and the esplanade, powder snow blown across the summits at dusk, embers over the Wolf's braziers.
  dragon_peak_trail:{fog:0xb6c3d2,density:0.01,count:50,color:0xfff3d0,size:0.055,opacity:0.4,area:[9.4,5.4],y:[0.2,4.2],rise:[0.02,0.08],drift:0.5,wind:0.45,glow:0.05,glowColor:0xfff0d0,mistColor:0xf2f5fa,mistOpacity:0.1,rayColor:0xfff2d6,rayOpacity:0.05},
  dragon_snowy_summit:{fog:0xa9a6c4,density:0.01,count:130,color:0xfff4ec,size:0.065,opacity:0.48,area:[9.4,5.4],y:[0.1,4.6],rise:[-0.5,-0.28],drift:0.55,wind:0.8,glow:0.08,glowColor:0xffc8a0,mistColor:0xf4e6ea,mistOpacity:0.1,rayColor:0xffd6b4,rayOpacity:0.05},
  dragon_hall_esplanade:{fog:0xb9c6d6,density:0.01,count:40,color:0xfff3d0,size:0.055,opacity:0.38,area:[9.2,5.2],y:[0.2,4.2],rise:[0.02,0.07],drift:0.45,wind:0.35,glow:0.06,glowColor:0xfff0d0,mistColor:0xf4f6fa,mistOpacity:0.08,rayColor:0xfff2d6,rayOpacity:0.06},
  dragon_wolf_cave:{fog:0x1c1612,density:0.014,count:70,color:0xe0a868,size:0.06,opacity:0.42,area:[9.0,5.0],y:[0.2,3.6],rise:[0.08,0.2],drift:0.24,glow:0.08,glowColor:0xd98a3a,mistColor:0x4a3a30,mistOpacity:0.16,rayColor:0xffb070,rayOpacity:0},
  // The Scorpion's arenas: sand and dust on the wind over the dunes, the ruins and the court, sand at dusk on the crest, saffron sparks rising in the Phoenix's nave, embers over the sanctuary's ash.
  scorpion_dune_track:{fog:0xdccaa8,density:0.01,count:70,color:0xf2deb2,size:0.05,opacity:0.4,area:[9.4,5.4],y:[0.05,2.6],rise:[0.0,0.05],drift:0.7,wind:0.9,glow:0.04,glowColor:0xfff0d0,mistColor:0xf4e8cc,mistOpacity:0.1,rayColor:0xfff0d2,rayOpacity:0.05},
  scorpion_dune_crest:{fog:0x9a7460,density:0.011,count:70,color:0xffd2a4,size:0.05,opacity:0.42,area:[9.4,5.4],y:[0.05,2.8],rise:[0.0,0.05],drift:0.6,wind:0.8,glow:0.06,glowColor:0xffb070,mistColor:0xd49a74,mistOpacity:0.12,rayColor:0xffc890,rayOpacity:0.05},
  scorpion_phoenix_ruins:{fog:0xd8c8aa,density:0.01,count:60,color:0xf0dcb0,size:0.05,opacity:0.4,area:[9.4,5.4],y:[0.05,2.8],rise:[0.0,0.06],drift:0.6,wind:0.7,glow:0.05,glowColor:0xffc070,mistColor:0xf2e6ca,mistOpacity:0.1,rayColor:0xfff0d2,rayOpacity:0.05},
  scorpion_phoenix_temple:{fog:0x2a2018,density:0.014,count:90,color:0xffb458,size:0.055,opacity:0.5,area:[9.0,5.0],y:[0.2,3.8],rise:[0.12,0.3],drift:0.22,glow:0.14,glowColor:0xffa040,mistColor:0x5a4636,mistOpacity:0.14,rayColor:0xffc070,rayOpacity:0},
  scorpion_ash_sanctuary:{fog:0x1e100a,density:0.015,count:70,color:0xff8a44,size:0.05,opacity:0.45,area:[9.0,5.0],y:[0.2,3.6],rise:[0.08,0.22],drift:0.2,glow:0.1,glowColor:0xff5a24,mistColor:0x3a2a22,mistOpacity:0.16,rayColor:0xff8040,rayOpacity:0},
  scorpion_records_court:{fog:0xdccab0,density:0.01,count:40,color:0xfff0d0,size:0.045,opacity:0.35,area:[9.2,5.2],y:[0.2,3.6],rise:[0.01,0.05],drift:0.35,wind:0.3,glow:0.04,glowColor:0xfff0d0,mistColor:0xf2e8d2,mistOpacity:0.08,rayColor:0xfff2d6,rayOpacity:0.06},
  // The final act's arenas: dust over the Tournament's sand under the veiled sky, embers rising from the burning arena and streets, ash falling on the square and the ramparts the next day, grey ash drifting round the breach before dawn and at dusk once it has closed.
  finale_destiny_arena:{fog:0xc6c9ce,density:0.009,count:36,color:0xe8e0cc,size:0.045,opacity:0.32,area:[9.4,5.4],y:[0.05,2.4],rise:[0.0,0.04],drift:0.4,wind:0.5,glow:0.03,glowColor:0xf2f2ee,mistColor:0xe4e6ea,mistOpacity:0.06,rayColor:0xf0f2f6,rayOpacity:0},
  finale_arena_breach:{fog:0x2a1e1a,density:0.014,count:130,color:0xffa04a,size:0.07,opacity:0.6,area:[9.4,5.4],y:[0.2,4.6],rise:[0.3,0.55],drift:0.3,glow:0.16,glowColor:0xff7a2a,mistColor:0x3a2a24,mistOpacity:0.16,rayColor:0xd6e2f4,rayOpacity:0.04},
  finale_burning_streets:{fog:0x3a2620,density:0.014,count:140,color:0xffa54d,size:0.075,opacity:0.62,area:[9.4,5.4],y:[0.2,4.6],rise:[0.32,0.58],drift:0.32,glow:0.16,glowColor:0xff7a2a,mistColor:0x4a3028,mistOpacity:0.16,rayColor:0xff9a50,rayOpacity:0},
  finale_smoke_square:{fog:0x8e8a84,density:0.012,count:70,color:0xb8b2aa,size:0.06,opacity:0.42,area:[9.4,5.4],y:[0.4,4.4],rise:[-0.12,-0.04],drift:0.4,wind:0.4,glow:0.03,glowColor:0xffa060,mistColor:0x8a847c,mistOpacity:0.14,rayColor:0xeadccb,rayOpacity:0},
  finale_rampart_reserve:{fog:0x8c8a86,density:0.012,count:60,color:0xb8b2aa,size:0.06,opacity:0.4,area:[9.4,5.4],y:[0.4,4.4],rise:[-0.1,-0.03],drift:0.45,wind:0.5,glow:0.03,glowColor:0xffa060,mistColor:0x8a847c,mistOpacity:0.12,rayColor:0xe8dccc,rayOpacity:0},
  finale_breach_heart:{fog:0x1e2430,density:0.014,count:70,color:0xc8ccd2,size:0.055,opacity:0.44,area:[9.2,5.2],y:[0.2,4.2],rise:[0.03,0.09],drift:0.3,wind:0.3,glow:0.08,glowColor:0xdce8ff,mistColor:0x2c3240,mistOpacity:0.16,rayColor:0xe6eefa,rayOpacity:0.05},
  finale_breach_scar:{fog:0x6e5a50,density:0.012,count:40,color:0xe0c8b0,size:0.05,opacity:0.36,area:[9.2,5.2],y:[0.2,3.8],rise:[0.0,0.04],drift:0.35,wind:0.3,glow:0.04,glowColor:0xffb88a,mistColor:0x8a6e60,mistOpacity:0.12,rayColor:0xffc8a0,rayOpacity:0.05},
};
let REQUESTED_REDUCED_GRAPHICS=campaignParams.get('reduced')==='1';
let REDUCED_GRAPHICS=prefersReducedMotion(REQUESTED_REDUCED_GRAPHICS);
let disposeMotionPreference=()=>{};
const STAGE_QA_ENABLED=import.meta.env.DEV&&campaignParams.get('stageqa')==='1';
const VFX_LAB_ENABLED=import.meta.env.DEV&&campaignParams.get('vfxlab')==='1'; // development only (final audit 2026-11-11, A6)
let disposeVfxComposerPanel=()=>{};
function campaignUnitHealth(){
  const out={};
  for(const u of G.deployedUnits||[]) out[u.campaignId||u.name]=Math.max(0,Math.round(u.alive?u.hp:0));
  return out;
}
const notifyCampaignResult=victory=>{
  for(const unit of G.units)disposeStatusIndicators(unit);
  window.parent.postMessage({
    type:'rpg-threejs:combat-result',victory,combatId:COMBAT_ID,inventory:G.inv,
    participants:G.deployedUnits.map(u=>u.campaignId||u.name),
    unitHealth:campaignUnitHealth(),
    // Facts only (set 1.18.0): the campaign decides any challenge prime from them.
    rounds:G.round||0, itemsUsed:G.itemsUsedTotal||0
  },location.origin);
};

// ============================= GAME STATE =============================
const G = {
  units:[], tilesMesh:[], grid:[], order:[], turnIdx:0, round:1,
  mode:'idle', active:null, selected:null, pinnedUnit:null, hover:null, hoverUnit:null,
  movedThisTurn:false, actedThisTurn:false, movedBeforeAct:false, skillMovedThisTurn:false, pending:null, busy:false, over:false, inv:{},
  basicAttacksThisTurn:0, itemsUsedThisTurn:0, itemsUsedTotal:0, actionSettlement:null,
  rosterDefs:[],selectedDeployId:null,deployPage:0,deployedUnits:[]
};
window.G = G;
const unitFocus=new UnitFocusController({
  dimOpacity:COMBAT_PRESENTATION.units.focusDimOpacity,
  moveDimOpacity:COMBAT_PRESENTATION.units.focusMoveDimOpacity,
  bossDimFloor:COMBAT_PRESENTATION.units.focusBossFloor,
  eliteDimFloor:COMBAT_PRESENTATION.units.focusEliteFloor,
});
function restoreUnitFocus(){
  unitFocus.restore();
  for(const u of G.units){ if(u.alive)continue; const state=getUnitVisualState(u.team,u.alive,u.downed); if(u.grp)u.grp.visible=state.visible; if(u.mat)u.mat.opacity=state.bodyOpacity; if(u.blob&&u.blob.material)u.blob.material.opacity=state.shadowOpacity; }
}

// ============================= TWEENS =============================
const tweens=[];
// Disposable cast poses also cover impact holds with no active transform tween.
const castMotionBaselines=new Map();
function settleReducedCastMotion(){
  if(!REDUCED_GRAPHICS)return;
  for(const [u,{epoch,baseline}] of castMotionBaselines){
    if(!isUnitMotionCurrent(u,epoch)){ castMotionBaselines.delete(u); continue; }
    u.grp.position.y=baseline.group.y;
    u.spr.scale.x=baseline.spriteScale.x; u.spr.scale.y=baseline.spriteScale.y;
    if(u.outline&&baseline.outlineScale){ u.outline.scale.x=baseline.outlineScale.x; u.outline.scale.y=baseline.outlineScale.y; }
  }
}
function tween(obj,to,dur,ease,onDone){
  const from={}; for(const k in to) from[k]=obj[k];
  const o={obj,to,from,dur:dur||0.3,ease:ease||easeOutCubic,t:0,onDone,onCancel:null,settled:false};
  tweens.push(o); return o;
}
function tweenP(obj,to,dur,ease,reducedMotion){ return new Promise(resolve=>{ const handle=tween(obj,to,dur,ease,()=>resolve({cancelled:false})); handle.reducedMotion=reducedMotion; handle.onCancel=()=>resolve({cancelled:true}); }); }
function wait(s){ return new Promise(r=>setTimeout(r,s*1000)); }
function hitStop(dur){ return wait(dur); }
function updateTweens(dt){
  for(let i=tweens.length-1;i>=0;i--){
    const o=tweens[i]; o.t+=dt; const p=clamp(o.t/o.dur,0,1), e=o.ease(p);
    // Only tagged ordinary-movement decoration follows live motion preferences.
    // Completion, elapsed time and tactical path channels keep their existing owners.
    const reduced=REDUCED_GRAPHICS&&o.reducedMotion;
    for(const k in o.to) o.obj[k]=lerp(reduced?.from?.[k]??o.from[k],reduced?.to?.[k]??o.to[k],e);
    if(p>=1){ tweens.splice(i,1); if(!o.settled){ o.settled=true; o.onDone&&o.onDone(); } }
  }
  settleReducedCastMotion();
}

// ============================= RENDERER / SCENE / CAMERA =============================
// No antialias: the scene goes through the composer's targets, so the canvas only ever receives one full-screen quad.
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=0.98;
document.body.appendChild(renderer.domElement);
window.__COMBAT_RENDERER=renderer;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x111923);
scene.fog=new THREE.FogExp2(0x52635c, COMBAT_PRESENTATION.ambientMist.fogDensity);
const combatVfxSystem=new VfxSystem();

const camera=new THREE.PerspectiveCamera(COMBAT_PRESENTATION.camera.fov, innerWidth/innerHeight, 0.1, 200);
// Procedural Octopath-style FX (no spritesheet dependency). Hooks are bound lazily:
// the helpers are defined further down. Marks and shared steps reach the parent as typed cues (combatCue).
const fxEngine=new FxEngine(scene,camera,{
  shake:(magnitude,duration)=>screenShake(magnitude,duration,magnitude>0.3),
  flash:(color,opacity)=>screenFlash(color,opacity),
  sfx:(id,step)=>{ const cue=sharedStepCue(id,step?.weight??'l'); if(cue)combatCue(cue,'step-'+id+'.'+(step?.key??'')); },
  mark:(cue,index,recipe)=>combatCue(cue,'mark'+index+'.'+recipe),
  slowmo:(scale,duration)=>{ if(REDUCED_GRAPHICS)return; G.timeScale=scale; G.slowUntil=performance.now()+duration*1000; },
  speedLines:(duration,color)=>showSpeedLines(duration,color),
  punch:(point,duration,hold)=>cameraPunch(point,duration,hold),
},3);
const fxDirector=new FxDirector(fxEngine);
fxEngine.reduced=REDUCED_GRAPHICS;
let cameraBaseFov=COMBAT_PRESENTATION.camera.fov;
function syncCombatHudCamera(){ const combatFov=combatHudCameraFov(innerWidth,COMBAT_PRESENTATION.camera.fov); cameraBaseFov=G.mode==='deploy'&&innerWidth<=560?Math.max(combatFov,68):combatFov; camera.fov=cameraBaseFov; camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); }
syncCombatHudCamera();
// Tactical overview, action push-ins and the in-arena spotlight (ultimates,
// boss signatures) all come from one director; shake stays screen-space.
const cameraDirector=new CombatCameraDirector({ tx:0, ty:COMBAT_PRESENTATION.camera.targetY, tz:0, yaw:0, dist:COMBAT_PRESENTATION.camera.baseDistance, height:COMBAT_PRESENTATION.camera.baseHeight, fov:0 });
const cameraFeedback=new CombatCameraFeedback();
function applyCam(dt=0){
  const shot=cameraDirector.update(dt);
  camera.position.set(shot.tx+Math.sin(shot.yaw)*shot.dist,shot.ty+shot.height,shot.tz+Math.cos(shot.yaw)*shot.dist);
  camera.lookAt(shot.tx,shot.ty,shot.tz);
  const fov=cameraBaseFov+shot.fov; if(Math.abs(camera.fov-fov)>1e-3){ camera.fov=fov; camera.updateProjectionMatrix(); }
}
applyCam();

// Lights
const hemi=new THREE.HemisphereLight(0xcfd8ca,0x313d36,0.86); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffead1,1.78);
sun.position.set(-9,15,9); sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-13,right:13,top:9,bottom:-9,near:1,far:60});
sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.025;
scene.add(sun);
const fill=new THREE.DirectionalLight(0xd5b184,0.48); fill.position.set(10,6,8); scene.add(fill);

// ============================= POST-PROCESSING (HD-2D) =============================
const composer=new EffectComposer(renderer);
const renderPass=new RenderPass(scene,camera);
composer.addPass(renderPass);
// Shaders compile together and off the main thread, under the composer's own target (the program depends on it). Left to
// the first frame they would compile one after the other, and a first fight would freeze the page. The fight opens once
// its scene is ready; the drawn effects of the skills present finish in the background.
const SCENE_COMPILE_LIMIT_MS=20000; let combatGraphicsStarted=false;
function compileForCombat(object){ const target=renderer.getRenderTarget(); renderer.setRenderTarget(composer.readBuffer); try{ return renderer.compileAsync(object,camera,scene); }finally{ renderer.setRenderTarget(target); } }
function warmSkills(ids){ if(combatGraphicsStarted)warmSkillFx(fxEngine,ids,compileForCombat).catch(error=>console.warn('Combat effects not prepared',error)); }
async function prepareCombatGraphics(){
  const sceneReady=compileForCombat(scene); combatGraphicsStarted=true;
  warmSkills([...G.units.flatMap(u=>u.skills),...G.rosterDefs.flatMap(def=>def.skills||[]),...COMBAT_SUPPORTS.map(support=>support.skillId)]);
  await Promise.race([sceneReady,new Promise(resolve=>setTimeout(resolve,SCENE_COMPILE_LIMIT_MS))]);
}
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),COMBAT_PRESENTATION.ambientMist.bloomStrength,COMBAT_PRESENTATION.ambientMist.bloomRadius,COMBAT_PRESENTATION.ambientMist.bloomThreshold);
composer.addPass(bloom);

const TiltShift={ uniforms:{ tDiffuse:{value:null}, w:{value:1/innerWidth}, h:{value:1/innerHeight},
    focus:{value:0.52}, range:{value:0.22}, strength:{value:2.6} },
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float w,h,focus,range,strength;varying vec2 vUv;
  void main(){
    float d=clamp((abs(vUv.y-focus)-range)/range,0.0,1.0); float b=d*d*strength;
    vec2 oh=vec2(w*b,0.0),ov=vec2(0.0,h*b);
    vec4 hc=texture2D(tDiffuse,vUv)*0.2270
      +(texture2D(tDiffuse,vUv+oh*1.3846)+texture2D(tDiffuse,vUv-oh*1.3846))*0.3162
      +(texture2D(tDiffuse,vUv+oh*3.2307)+texture2D(tDiffuse,vUv-oh*3.2307))*0.0703;
    vec4 vc=texture2D(tDiffuse,vUv)*0.2270
      +(texture2D(tDiffuse,vUv+ov*1.3846)+texture2D(tDiffuse,vUv-ov*1.3846))*0.3162
      +(texture2D(tDiffuse,vUv+ov*3.2307)+texture2D(tDiffuse,vUv-ov*3.2307))*0.0703;
    gl_FragColor=(hc+vc)*0.5;
  }`};
const tiltPass=new ShaderPass(TiltShift); TiltShift.uniforms.strength.value=COMBAT_PRESENTATION.ambientMist.tiltShiftStrength; composer.addPass(tiltPass);

const Grade={ uniforms:{ tDiffuse:{value:null}, time:{value:0}, sat:{value:COMBAT_PRESENTATION.grade.saturation}, con:{value:COMBAT_PRESENTATION.grade.contrast},
    warm:{value:new THREE.Vector3(...COMBAT_PRESENTATION.grade.warm)}, vig:{value:COMBAT_PRESENTATION.grade.vignette}, lift:{value:COMBAT_PRESENTATION.grade.centerLift}, grain:{value:COMBAT_PRESENTATION.grade.grain} },
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time,sat,con,vig,lift,grain;uniform vec3 warm;varying vec2 vUv;
  void main(){
    vec4 c=texture2D(tDiffuse,vUv);
    c.rgb=(c.rgb-0.5)*con+0.5;
    float l=dot(c.rgb,vec3(0.299,0.587,0.114));
    c.rgb=mix(vec3(l),c.rgb,sat)*warm;
    vec2 q=vUv-0.5; float d=dot(q,q);
    c.rgb+=lift*smoothstep(0.44,0.0,d)*vec3(1.0,0.88,0.62);
    c.rgb*=clamp(1.0-d*vig,0.0,1.0);
    float g=fract(sin(dot(vUv+time*0.0007,vec2(12.9898,78.233)))*43758.5453);
    c.rgb+=(g-0.5)*grain;
    gl_FragColor=c;
  }`};
const gradePass=new ShaderPass(Grade); composer.addPass(gradePass);

// V2.6.1 — Screen-space impact shake pass. Offsets the entire rendered image
// in UV space. Works regardless of which camera RenderPass uses (tactical or
// CombatStage), because it operates on the already-rendered framebuffer.
const ImpactShake={ uniforms:{ tDiffuse:{value:null}, shakeOffset:{value:new THREE.Vector2(0,0)} },
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform vec2 shakeOffset; varying vec2 vUv;
  void main(){
    vec2 uv=vUv+shakeOffset;
    // Clamp to edge to avoid wrapping artifacts at screen boundaries
    uv=clamp(uv,vec2(0.0),vec2(1.0));
    gl_FragColor=texture2D(tDiffuse,uv);
  }`};
const impactShakePass=new ShaderPass(ImpactShake); composer.addPass(impactShakePass);

composer.addPass(new OutputPass());


addEventListener('resize',()=>{
  syncCombatHudCamera();
  renderer.setSize(innerWidth,innerHeight); composer.setSize(innerWidth,innerHeight);
  bloom.setSize(innerWidth,innerHeight);
  TiltShift.uniforms.w.value=1/innerWidth; TiltShift.uniforms.h.value=1/innerHeight;
});

// ============================= PROCEDURAL PIXEL-ART SPRITES =============================
const PAL={
  knight:{skin:'#f0c39b',hair:'#6b4a2a',c1:'#4f63b5',c2:'#2f3c78',acc:'#d9b25a',metal:'#d2d8ea',wpn:'sword',head:'helm'},
  archer:{skin:'#f0c39b',hair:'#caa24a',c1:'#4f9f5e',c2:'#2f6b3c',acc:'#caa05a',metal:'#cfd6e6',wpn:'bow',head:'hood-light'},
  mage:{skin:'#f0c39b',hair:'#3a2a55',c1:'#7a4fb0',c2:'#4d2f78',acc:'#f4d98b',metal:'#e6c2ff',wpn:'staff',head:'hat'},
  cleric:{skin:'#f0c39b',hair:'#b06a3a',c1:'#ece6d4',c2:'#c9bfa0',acc:'#d9b25a',metal:'#fff3c4',wpn:'mace',head:'hair'},
  brigand:{skin:'#d9a87a',hair:'#2a2a2a',c1:'#7a3636',c2:'#4d2222',acc:'#8a6a3a',metal:'#c2c8d6',wpn:'dagger',head:'hair'},
  brute:{skin:'#cf9a6a',hair:'#3a2a1a',c1:'#6a5638',c2:'#473722',acc:'#9a3030',metal:'#b9bfcf',wpn:'club',head:'bald'},
  darkmage:{skin:'#caa6c2',hair:'#150f24',c1:'#3a2a60',c2:'#221842',acc:'#b06aff',metal:'#c79bff',wpn:'staff',head:'darkhood'},
  rogue:{skin:'#f0c39b',hair:'#caa24a',c1:'#8a7a5a',c2:'#5a4a3a',acc:'#c9a05a',metal:'#cfd6e6',wpn:'dagger',head:'hood-light'}
};
const SPR={};
const externalSpriteCache=new Map();
const pixelSheetTextures=new Map();
async function preloadPixelSheet(unitId){
  const entry=resolvePixelSheet(unitId); if(!entry||pixelSheetTextures.has(entry.unitId))return;
  try{
    const tex=await new THREE.TextureLoader().loadAsync(entry.file);
    tex.colorSpace=THREE.SRGBColorSpace; tex.magFilter=THREE.LinearFilter; tex.minFilter=THREE.LinearFilter; tex.generateMipmaps=false; tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
    pixelSheetTextures.set(entry.unitId,tex);
  }catch(err){ console.warn('Feuille pixel indisponible',entry.file,err); }
}
function drawUnit(kind){
  const GW=22,GH=30,S=8,P=PAL[kind];
  const cv=document.createElement('canvas'); cv.width=GW*S; cv.height=GH*S;
  const x=cv.getContext('2d'); x.imageSmoothingEnabled=false;
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a*S,b*S,w*S,h*S);};
  const sh=(a,b,w,h)=>{x.fillStyle='rgba(0,0,0,.22)';x.fillRect(a*S,b*S,w*S,h*S);};
  // legs + boots
  R(8,19,3,7,P.c2); R(11,19,3,7,P.c2); R(8,25,3,1,'#23202b'); R(11,25,3,1,'#23202b');
  // arms
  R(5,11,2,7,P.c1); R(15,11,2,7,P.c1); R(5,17,2,2,P.skin); R(15,17,2,2,P.skin);
  // torso
  R(7,11,8,8,P.c1); sh(7,16,8,3); R(7,17,8,1,P.acc);
  // chest emblem
  R(10,12,2,3,P.acc);
  // head
  R(7,3,8,8,P.skin); sh(7,9,8,2);
  // eyes
  R(9,6,1,2,'#241a14'); R(13,6,1,2,'#241a14');
  // headgear
  if(P.head==='helm'){R(6,2,10,3,P.metal);R(6,5,10,1,P.metal);R(6,6,1,4,P.metal);R(15,6,1,4,P.metal);R(8,4,6,1,'#9aa3bd');}
  else if(P.head==='hat'){R(5,1,12,2,P.c1);R(7,-0,8,1,P.c1);R(8,0,6,2,P.c2);R(6,2,10,1,P.acc);}
  else if(P.head==='hood-light'){R(5,1,12,4,P.c1);R(6,5,2,5,P.c1);R(14,5,2,5,P.c1);}
  else if(P.head==='darkhood'){R(5,0,12,6,P.c1);R(6,6,2,5,P.c1);R(14,6,2,5,P.c1);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(7*S,5*S,8*S,4*S);R(9,7,1,2,'#c79bff');R(13,7,1,2,'#c79bff');}
  else if(P.head==='bald'){R(6,2,10,3,P.skin);}
  else {R(5,1,12,4,P.hair);R(6,4,1,3,P.hair);R(15,4,1,3,P.hair);}
  // weapon
  if(P.wpn==='sword'){R(16,4,1,11,P.metal);R(17,5,1,8,'#aeb6cd');R(15,14,3,1,P.acc);R(16,15,1,3,P.c2);}
  else if(P.wpn==='bow'){R(4,7,1,12,P.acc);R(5,7,1,2,P.acc);R(5,17,1,2,P.acc);x.strokeStyle='#e7e0c6';x.lineWidth=S*0.4;x.beginPath();x.moveTo(4.5*S,7*S);x.lineTo(4.5*S,19*S);x.stroke();}
  else if(P.wpn==='staff'){R(16,3,1,15,P.c2);const og=x.createRadialGradient(16.5*S,3*S,1,16.5*S,3*S,3.5*S);og.addColorStop(0,'#ffffff');og.addColorStop(.5,P.metal);og.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=og;x.fillRect(13*S,0,8*S,7*S);}
  else if(P.wpn==='mace'){R(16,7,1,11,P.c2);R(15,5,3,3,P.metal);R(15,4,3,1,P.acc);}
  else if(P.wpn==='dagger'){R(16,11,1,5,P.metal);R(15,15,3,1,P.acc);}
  else if(P.wpn==='club'){R(16,6,2,12,P.c2);R(15,5,4,4,'#7a6038');}
  return {cv,GW,GH,S};
}
function texFromCanvas(cv){ const t=new THREE.CanvasTexture(cv); t.magFilter=THREE.NearestFilter; t.minFilter=THREE.NearestFilter; t.colorSpace=THREE.SRGBColorSpace; t.generateMipmaps=false; return t; }
function uiPortraitFor(path){ return path; }
function strategicVisualFor(def){
  if(!def)return null;
  const identities=[def.combatPoseUnitId,def.unitId,def.definitionId,def.visualProfileId,def.campaignId,def.id,def.portrait];
  for(const identity of identities){
    const visual=resolveStrategicUnitVisual(identity);
    if(visual)return visual;
  }
  return null;
}
const EXTERNAL_SPRITE_HEIGHTS={
  '/assets/characters/pixel/masters/serpent_raider.png':1.76,
  '/assets/characters/pixel/masters/serpent_brute.png':1.76,
  '/assets/characters/pixel/masters/serpent_oracle.png':1.76,
  '/assets/characters/pixel/masters/serpent_duelist_elite.png':2.08,
  '/assets/characters/pixel/masters/serpent_general_boss.png':2.42,
  '/assets/characters/pixel/masters/wolf.png':1.42,
  '/assets/characters/pixel/masters/venom_serpent.png':1.48,
  '/assets/characters/pixel/masters/forest_spider.png':1.34,
  '/assets/characters/pixel/masters/forest_badger.png':1.32,
  '/assets/characters/pixel/masters/marsh_toad.png':1.36,
  '/assets/characters/pixel/masters/cave_rat.png':1.24,
  '/assets/characters/pixel/masters/wild_boar.png':1.42,
  '/assets/characters/pixel/masters/goblin.png':1.72,
  '/assets/characters/pixel/masters/skeleton.png':1.9,
  '/assets/characters/pixel/archive/non-demo/troll.png':2.3,
  '/assets/characters/pixel/archive/non-demo/undead_champion.png':2.18,
  '/assets/characters/pixel/masters/forest_troll_elite.png':2.3,
  '/assets/characters/pixel/masters/young_dragon_elite.png':2.22,
  '/assets/characters/pixel/masters/alaric.png':2.42,
  '/assets/characters/pixel/archive/non-demo/aldric.png':2.08,
  '/assets/characters/pixel/archive/non-demo/talon.png':2.05,
  '/assets/characters/pixel/masters/lancer.png':2.12
};
/**
 * OD-2026-11-15-A (P3): the battlefield waits only for the sprites of the units this fight can show (the company's
 * roster, the formation and its waves, the boss with its escorts and phases), then the rest of the game's sprites load
 * in the background. Every other mode (standalone, development QA) keeps waiting for all of them.
 */
function allSpriteDefinitions(){
  return [
    ...CAMPAIGN_SQUAD,
    ...DEFS,
    ...BOSS_DEFS,
    ...Object.values(BOSS_ESCORTS).flat(),
    ...Object.values(VISUAL_UNIT_TEMPLATES),
  ].filter(Boolean);
}
function fightSpriteDefinitions(){
  if(!CAMPAIGN_MODE||QA_ENABLED||CHARACTER_SYSTEM_V2_QA||STAGE_QA_ENABLED)return null;
  return [
    ...playerDefinitions(),
    ...(IS_BOSS_COMBAT?bossEncounterDefs():encounterFoeDefs()),
    ...COMBAT_PHASES.flatMap((_,index)=>campaignPhaseDefs(index)),
  ].filter(Boolean);
}
async function preloadExternalSprites(){
  const everything=allSpriteDefinitions();
  // Which visual a URL stands for never depends on the subset loaded, so a sprite gets the same size either way.
  const strategicVisuals=new Map();
  for(const definition of everything){
    const visual=strategicVisualFor(definition);
    if(visual)strategicVisuals.set(visual.src,visual);
  }
  for(const portrait of Object.values(BOSS_PORTRAITS)){
    const visual=resolveStrategicUnitVisual(portrait);
    if(visual)strategicVisuals.set(visual.src,visual);
  }
  const fight=fightSpriteDefinitions();
  if(!fight)return loadSprites(everything,Object.values(BOSS_PORTRAITS),strategicVisuals);
  await loadSprites(fight,[],strategicVisuals);
  loadSprites(everything,Object.values(BOSS_PORTRAITS),strategicVisuals).catch(err=>console.warn('Sprites de fond indisponibles',err));
}
async function loadSprites(definitions,portraits,strategicVisuals){
  const urls=[...new Set([
    ...definitions.map(unit=>strategicVisualFor(unit)?.src||unit.portrait),
    ...portraits.map(portrait=>resolveStrategicUnitVisual(portrait)?.src||portrait),
  ].filter(url=>typeof url==='string'&&(url.startsWith('/assets/characters/pixel/combat/')||url.startsWith('/assets/characters/pixel/masters/'))))];
  const sheetIdentities=[
    ...definitions.map(def=>strategicVisualFor(def)?.unitId),
    ...portraits.map(portrait=>resolveStrategicUnitVisual(portrait)?.unitId),
    ...definitions.map(def=>def.portrait),
  ].filter(Boolean);
  await Promise.all(sheetIdentities.map(identity=>preloadPixelSheet(identity)));
  if(!urls.length)return;
  await Promise.all(urls.map(async url=>{
    if(externalSpriteCache.has(url))return;
    try{
      const tex=await new THREE.TextureLoader().loadAsync(url);
      tex.colorSpace=THREE.SRGBColorSpace; tex.magFilter=THREE.NearestFilter; tex.minFilter=THREE.LinearFilter; tex.generateMipmaps=false;
      const strategic=strategicVisuals.get(url);
      if(strategic){
        const scale=strategic.worldUnitsPerPixel*strategic.scaleCorrection;
        const w=strategic.sourceSizePx.width*scale,h=strategic.sourceSizePx.height*scale;
        const baseY=(strategic.anchor.y-strategic.sourceSizePx.height*0.5)*scale;
        externalSpriteCache.set(url,{tex,w,h,baseY,ar:w/h,portrait:url,external:true,authoritativePhysicalScale:true,strategicVisual:strategic});
      }else{
        const img=tex.image||{width:640,height:768},h=EXTERNAL_SPRITE_HEIGHTS[url]||2.08,w=Math.min(2.18,Math.max(1.08,img.width/img.height*h));
        externalSpriteCache.set(url,{tex,w,h,baseY:h*0.5,ar:w/h,portrait:url,external:true,authoritativePhysicalScale:false});
      }
    }catch(err){
      console.warn('Sprite externe indisponible',url,err);
    }
  }));
}
function outlineCanvas(cv,S,c){ const w=cv.width,h=cv.height; const sd=cv.getContext('2d').getImageData(0,0,w,h).data;
  const out=document.createElement('canvas'); out.width=w; out.height=h; const o=out.getContext('2d'); o.imageSmoothingEnabled=false;
  const od=o.createImageData(w,h), dd=od.data; const A=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:sd[(y*w+x)*4+3];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const i=(y*w+x)*4; if(sd[i+3]<=40 && (A(x-S,y)>40||A(x+S,y)>40||A(x,y-S)>40||A(x,y+S)>40)){ dd[i]=c[0];dd[i+1]=c[1];dd[i+2]=c[2];dd[i+3]=255; } }
  o.putImageData(od,0,0); o.drawImage(cv,0,0); return out; }
function buildSprites(){
  for(const k in PAL){
    const {cv,GW,S}=drawUnit(k); const ocv=outlineCanvas(cv,S,[22,16,30]);
    SPR[k]={ tex:texFromCanvas(ocv), w:GW/30*1.9, h:1.9, ar:GW/30 };
    const pc=document.createElement('canvas'); pc.width=14*S; pc.height=20*S;
    const px=pc.getContext('2d'); px.imageSmoothingEnabled=false;
    px.fillStyle='#1a1f30'; px.fillRect(0,0,pc.width,pc.height);
    px.drawImage(ocv, 4*S,1*S,14*S,20*S, 0,0,14*S,20*S);
    SPR[k].portrait=pc.toDataURL();
  }
}

// ============================= WORLD / MAP =============================
const worldRoot=new THREE.Group(); scene.add(worldRoot);
const hlGroup=new THREE.Group(); scene.add(hlGroup);
const G_timeMats=[];
const wX=gx=>(gx-(CFG.W-1)/2)*CFG.TILE;
const wZ=gz=>(gz-(CFG.D-1)/2)*CFG.TILE;
const tileTop=(gx,gz)=> (G.grid[gx]&&G.grid[gx][gz])?G.grid[gx][gz].topY:0;
const inBounds=(gx,gz)=>gx>=0&&gz>=0&&gx<CFG.W&&gz<CFG.D;
const cellAt=(gx,gz)=>inBounds(gx,gz)?G.grid[gx][gz]:null;

function mat(top,side){ return [side,side,top,side,side,side]; }
function makeShortGrassGeometry(){
  const positions=[],indices=[];
  const blades=[
    [-.12,-.08,.15,-.025],[.08,-.1,.18,.025],[-.04,.08,.14,-.045],[.13,.06,.12,.045]
  ];
  for(const [x,z,h,bend] of blades){
    const base=positions.length/3,w=.038;
    positions.push(x-w,0,z,x+w,0,z,x+bend,h,z);
    indices.push(base,base+1,base+2);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setIndex(indices); geo.computeVertexNormals(); return geo;
}
function buildPlayableGrass(){
  const random=mulberry32(42817), placements=[];
  for(let gx=0;gx<CFG.W;gx++)for(let gz=0;gz<CFG.D;gz++){
    const c=cellAt(gx,gz); if(!c||!c.walkable)continue;
    const density=(gx<1||gx>=CFG.W-1||gz===0||gz>=CFG.D-1)?1:0;
    for(let i=0;i<density;i++)placements.push({
      x:wX(gx)+(random()-.5)*.76,y:c.topY+.012,z:wZ(gz)+(random()-.5)*.76,
      r:random()*Math.PI*2,s:.68+random()*.78,col:random()
    });
  }
  const mat=new THREE.MeshBasicMaterial({color:0x71865d,side:THREE.DoubleSide,transparent:true,opacity:COMBAT_PRESENTATION.arena.groundCoverOpacityIdle,vertexColors:true});
  const grass=new THREE.InstancedMesh(makeShortGrassGeometry(),mat,placements.length);
  const tr=new THREE.Object3D();
  placements.forEach((p,i)=>{ tr.position.set(p.x,p.y,p.z);tr.rotation.set(0,p.r,(p.col-.5)*.1);tr.scale.set(p.s,p.s,p.s);tr.updateMatrix();grass.setMatrixAt(i,tr.matrix);
    grass.setColorAt(i,new THREE.Color().setHSL(.24+p.col*.025,.28,.26+p.col*.08)); });
  grass.instanceMatrix.needsUpdate=true;if(grass.instanceColor)grass.instanceColor.needsUpdate=true;grass.receiveShadow=true;grass.renderOrder=1;
  worldRoot.add(grass);G.groundCover=grass;
}
function buildGridOverlay(){
  const positions=[],y=.04,zLen=CFG.D*CFG.TILE,xLen=CFG.W*CFG.TILE;
  const underMat=new THREE.MeshBasicMaterial({color:0x261b0f,transparent:true,opacity:.46,depthWrite:false,depthTest:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  const coreMat=new THREE.MeshBasicMaterial({color:0xd1ba83,transparent:true,opacity:.76,depthWrite:false,depthTest:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  const glowMat=new THREE.MeshBasicMaterial({color:0xd9c08a,transparent:true,opacity:.16,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
  const knotMat=new THREE.MeshBasicMaterial({color:0xd8bf86,transparent:true,opacity:.52,depthWrite:false,depthTest:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  const underX=new THREE.PlaneGeometry(xLen+.08,.052),coreX=new THREE.PlaneGeometry(xLen+.04,.019),glowX=new THREE.PlaneGeometry(xLen+.12,.088),underZ=new THREE.PlaneGeometry(.052,zLen+.08),coreZ=new THREE.PlaneGeometry(.019,zLen+.04),glowZ=new THREE.PlaneGeometry(.088,zLen+.12),knotGeo=new THREE.PlaneGeometry(.058,.058);
  G.gridBandUnderMaterial=underMat; G.gridBandCoreMaterial=coreMat; G.gridBandGlowMaterial=glowMat; G.gridKnotMaterial=knotMat;
  const addBand=(geo,mat,x,z,order)=>{ const m=new THREE.Mesh(geo,mat); m.rotation.x=-Math.PI/2; m.position.set(x,y,z); m.renderOrder=order; worldRoot.add(m); return m; };
  for(let i=0;i<=CFG.D;i++){ const z=(i-CFG.D/2)*CFG.TILE; addBand(glowX,glowMat,0,z,COMBAT_RENDER_LAYERS.TILE_BASE); addBand(underX,underMat,0,z,COMBAT_RENDER_LAYERS.TILE_BASE+.1); addBand(coreX,coreMat,0,z,COMBAT_RENDER_LAYERS.TILE_BASE+.2); }
  for(let i=0;i<=CFG.W;i++){ const x=(i-CFG.W/2)*CFG.TILE; addBand(glowZ,glowMat,x,0,COMBAT_RENDER_LAYERS.TILE_BASE); addBand(underZ,underMat,x,0,COMBAT_RENDER_LAYERS.TILE_BASE+.1); addBand(coreZ,coreMat,x,0,COMBAT_RENDER_LAYERS.TILE_BASE+.2); }
  for(let gx=0;gx<CFG.W;gx++)for(let gz=0;gz<CFG.D;gz++){ const c=cellAt(gx,gz);if(!c||c.water)continue; const x=wX(gx),z=wZ(gz),h=.486; positions.push(x-h,y+.01,z-h,x+h,y+.01,z-h,x+h,y+.01,z-h,x+h,y+.01,z+h,x+h,y+.01,z+h,x-h,y+.01,z+h,x-h,y+.01,z+h,x-h,y+.01,z-h); }
  for(let ix=0;ix<=CFG.W;ix++)for(let iz=0;iz<=CFG.D;iz++){ const k=new THREE.Mesh(knotGeo,knotMat); k.rotation.x=-Math.PI/2; k.rotation.z=Math.PI/4; k.position.set((ix-CFG.W/2)*CFG.TILE,y+.012,(iz-CFG.D/2)*CFG.TILE); k.renderOrder=COMBAT_RENDER_LAYERS.TILE_BASE+.3; worldRoot.add(k); }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  const material=new THREE.LineBasicMaterial({color:0xc7ad74,transparent:true,opacity:.045,depthWrite:false,depthTest:false,fog:false,toneMapped:false});
  const lines=new THREE.LineSegments(geo,material);lines.renderOrder=COMBAT_RENDER_LAYERS.TILE_BASE+.4;worldRoot.add(lines);G.gridLines=lines;
}
async function buildWorld(){
  G.arena=new CombatArena({sceneId:COMBAT_SCENE_ID,columns:CFG.W,rows:CFG.D,tile:CFG.TILE,reducedGraphics:REDUCED_GRAPHICS});
  await G.arena.build();
  worldRoot.add(G.arena.root);
  G.arena.applyLighting({renderer,scene,hemi,sun,fill});
  setPixelSpriteLight(G.arena.theme.spriteTint,G.arena.theme.spriteRim);
  syncCombatHudCamera();
  G.environment=buildSceneAmbience(COMBAT_SCENE_ID);
  const pickMaterial=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,color:0x000000});
  const geoCache={};
  for(let gx=0;gx<CFG.W;gx++){ G.grid[gx]=[];
    for(let gz=0;gz<CFG.D;gz++){
      const water=false;
      const lv=0;
      const top=0, bh=.04, key='pick';
      const geo=geoCache[key]||(geoCache[key]=new RoundedBoxGeometry(CFG.TILE*0.98,bh,CFG.TILE*0.98,2,0.035));
      const m=new THREE.Mesh(geo,pickMaterial);
      m.position.set(wX(gx), top-bh/2 - (water?0.05:0), wZ(gz));
      m.receiveShadow=false; m.castShadow=false;
      m.userData={gx,gz}; worldRoot.add(m);
      G.tilesMesh.push(m);
      G.grid[gx][gz]={gx,gz,walkable:true,topY:top,mesh:m,occupant:null};
    }
  }
  if(COMBAT_PRESENTATION.arena.showBaseGridBorders||(GRID_DEBUG_ENABLED&&COMBAT_PRESENTATION.arena.showDebugGridBorders))buildGridOverlay();
}

function makeRayTex(){ const c=document.createElement('canvas'); c.width=256; c.height=256; const x=c.getContext('2d'); x.clearRect(0,0,256,256);
  for(let i=0;i<7;i++){ const cx=18+i*34+rnd(-8,8), w=10+rnd(0,16);
    const g=x.createLinearGradient(0,0,0,256); g.addColorStop(0,'rgba(255,226,165,0)'); g.addColorStop(0.16,'rgba(255,214,150,0.55)'); g.addColorStop(0.55,'rgba(255,200,130,0.28)'); g.addColorStop(1,'rgba(255,190,120,0)');
    x.fillStyle=g; x.save(); x.translate(cx,0); x.transform(1,0,-0.4,1,0,0); x.fillRect(-w/2,0,w,256); x.restore(); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t; }
function makeGlowTex(){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); const g=x.createRadialGradient(64,64,2,64,64,64); g.addColorStop(0,'rgba(255,242,205,0.95)'); g.addColorStop(0.32,'rgba(255,212,142,0.5)'); g.addColorStop(1,'rgba(255,190,120,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function buildGodRays(){ G.rays=[]; const baseTex=makeRayTex();
  const addShaft=(w,h,px,py,pz,rotZ,op,spd,uScale)=>{ const m=baseTex.clone(); m.needsUpdate=true; m.repeat.set(uScale,1);
    const mat=new THREE.MeshBasicMaterial({map:m,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:op,color:0xe8c493});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat); mesh.position.set(px,py,pz); mesh.rotation.z=rotZ; mesh.renderOrder=2; scene.add(mesh);
    G.rays.push({mat,map:m,base:op,spd,pulse:rnd(0.35,0.7),amp:op*0.45,ph:rnd(0,6.28)}); };
  addShaft(48,30,-4,9.5,-12,0.16,COMBAT_PRESENTATION.ambientMist.godRayOpacity,0.003,1.0);
  addShaft(42,28,-1,8.6,-9,0.30,COMBAT_PRESENTATION.ambientMist.godRayOpacity*0.72,0.005,1.6);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshBasicMaterial({map:makeGlowTex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:COMBAT_PRESENTATION.ambientMist.godRayGlowOpacity}));
  glow.position.set(-7,11.5,-15); glow.renderOrder=1; scene.add(glow);
  G.rays.push({mat:glow.material,map:null,base:COMBAT_PRESENTATION.ambientMist.godRayGlowOpacity,spd:0,pulse:0.5,amp:COMBAT_PRESENTATION.ambientMist.godRayGlowOpacity*0.28,ph:1.5}); }
function toneObject(obj){ obj.traverse(child=>{ if(!(child instanceof THREE.Mesh)||!child.material)return; const list=Array.isArray(child.material)?child.material:[child.material]; const toned=list.map(material=>{ const clone=material.clone(); if(clone.color){ const hsl={}; clone.color.getHSL(hsl); clone.color.setHSL(hsl.h,hsl.s*COMBAT_PRESENTATION.props.saturation,hsl.l*COMBAT_PRESENTATION.props.contrast); } clone.transparent=true; clone.opacity=COMBAT_PRESENTATION.props.opacity; clone.depthWrite=false; return clone; }); child.material=Array.isArray(child.material)?toned:toned[0]; }); return obj; }
function buildProps(){
  const place=(obj,x,z,rotation=0,scale=1)=>{ toneObject(obj); obj.position.set(x,-.02,z);obj.rotation.y=rotation;obj.scale.setScalar(scale*COMBAT_PRESENTATION.props.scale);obj.castShadow=true;obj.receiveShadow=true;worldRoot.add(obj); };
  place(createForestStump(),-5.15,-2.75,.25,.86);
  place(createForestStump(),5.08,2.72,-.4,.72);
  place(createMossyRock(1),-5.18,2.52,.4,.82);
  place(createMossyRock(2),5.18,-2.58,-.2,.78);
  place(createBrokenColumn(),-3.85,-3.22,.35,.66);
  place(createBrokenColumn(),3.98,3.18,-.25,.62);
  place(createLanternPost(),-5.18,-.48,0,.64);
  place(createLanternPost(),5.15,.66,Math.PI,.64);
}

function buildDust(){
  const N=64, pos=new Float32Array(N*3), spd=[];
  for(let i=0;i<N;i++){ pos[i*3]=rnd(-9,9); pos[i*3+1]=rnd(.3,7); pos[i*3+2]=rnd(-5,6); spd.push(rnd(.05,.2)); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const dust=new THREE.Points(g,new THREE.PointsMaterial({color:0xd8c091,size:.052,transparent:true,opacity:.28,depthWrite:false}));
  scene.add(dust); G.dust={mesh:dust,spd,N};
}

function makeSoftParticleTex(){
  const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d');
  const g=x.createRadialGradient(32,32,1,32,32,31);
  g.addColorStop(0,'rgba(255,255,255,0.92)'); g.addColorStop(0.42,'rgba(255,255,255,0.34)'); g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g; x.fillRect(0,0,64,64);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function makeHazeTex(){
  const c=document.createElement('canvas'); c.width=512; c.height=192; const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,192);
  g.addColorStop(0,'rgba(255,255,255,0)');
  g.addColorStop(0.35,'rgba(255,255,255,0.22)');
  g.addColorStop(0.62,'rgba(255,255,255,0.38)');
  g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g; x.fillRect(0,0,512,192);
  for(let i=0;i<18;i++){
    const cx=rnd(0,512), cy=rnd(36,156), rx=rnd(38,94), ry=rnd(10,28);
    const p=x.createRadialGradient(cx,cy,1,cx,cy,rx);
    p.addColorStop(0,`rgba(255,255,255,${rnd(.12,.28)})`);
    p.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle=p; x.beginPath(); x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2); x.fill();
  }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=THREE.RepeatWrapping; t.wrapT=THREE.ClampToEdgeWrapping; return t;
}
function buildSceneAmbience(sceneId){
  const p=SCENE_AMBIENCE[sceneId]||SCENE_AMBIENCE.forest_route;
  const pos=new Float32Array(p.count*3),spd=[],phase=[];
  for(let i=0;i<p.count;i++){
    pos[i*3]=rnd(-p.area[0],p.area[0]); pos[i*3+1]=rnd(p.y[0],p.y[1]); pos[i*3+2]=rnd(-p.area[1],p.area[1]);
    spd.push(rnd(p.rise[0],p.rise[1])); phase.push(rnd(0,Math.PI*2));
  }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const mat=new THREE.PointsMaterial({map:makeSoftParticleTex(),color:p.color,size:p.size,transparent:true,opacity:p.opacity,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
  const points=new THREE.Points(geo,mat); points.name='SceneAmbienceParticles'; points.renderOrder=1; points.raycast=()=>{}; scene.add(points);
  const glowMat=new THREE.MeshBasicMaterial({map:makeGlowTex(),color:p.glowColor,transparent:true,opacity:p.glow,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(24,15),glowMat); glow.name='SceneAmbienceGlow'; glow.position.set(0,3,-14); glow.renderOrder=-5; glow.raycast=()=>{}; scene.add(glow);
  const hazeTex=makeHazeTex();
  const hazeMat=new THREE.MeshBasicMaterial({map:hazeTex,color:p.mistColor,transparent:true,opacity:p.mistOpacity,depthWrite:false,depthTest:true,blending:THREE.NormalBlending,fog:false,toneMapped:false});
  const haze=new THREE.Mesh(new THREE.PlaneGeometry(18,5.2),hazeMat); haze.name='SceneAmbienceHaze'; haze.position.set(0,1.4,-9.5); haze.scale.set(2.2,1.6,1); haze.renderOrder=-4; haze.raycast=()=>{}; scene.add(haze);
  const rayTex=makeRayTex();
  const rayMat=new THREE.MeshBasicMaterial({map:rayTex,color:p.rayColor,transparent:true,opacity:p.rayOpacity,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
  const rays=new THREE.Mesh(new THREE.PlaneGeometry(20,10),rayMat); rays.name='SceneAmbienceRays'; rays.position.set(-1.4,4.6,-7.4); rays.rotation.z=-0.08; rays.renderOrder=-4.5; rays.raycast=()=>{}; scene.add(rays);
  return {update(t,dt,reduced){
    const attr=geo.attributes.position;
    points.visible=!reduced; mat.opacity=reduced?0:p.opacity*(0.86+Math.sin(t*1.1)*0.14);
    haze.visible=true; hazeMat.opacity=reduced?p.mistOpacity*0.34:p.mistOpacity*(0.82+Math.sin(t*0.42)*0.18);
    glow.visible=true; glowMat.opacity=reduced?p.glow*0.3:p.glow*(0.78+Math.sin(t*0.72)*0.22);
    rays.visible=!reduced; rayMat.opacity=reduced?0:p.rayOpacity*(0.72+Math.sin(t*0.5)*0.28);
    hazeTex.offset.x=(hazeTex.offset.x+dt*0.006)%1;
    rayTex.offset.y=(rayTex.offset.y+dt*0.004)%1;
    if(reduced)return;
    for(let i=0;i<p.count;i++){
      let y=attr.getY(i)+spd[i]*dt;
      if(y>p.y[1]){ y=p.y[0]; attr.setX(i,rnd(-p.area[0],p.area[0])); attr.setZ(i,rnd(-p.area[1],p.area[1])); }
      else if(y<p.y[0]){ y=p.y[1]; attr.setX(i,rnd(-p.area[0],p.area[0])); attr.setZ(i,rnd(-p.area[1],p.area[1])); } // falling snow
      attr.setY(i,y);
      let x=attr.getX(i)+Math.sin(t*0.72+phase[i])*p.drift*dt*0.1+(p.wind||0)*dt;
      if(p.wind&&x>p.area[0])x-=p.area[0]*2; // the wind carries it across and round again
      attr.setX(i,x);
      attr.setZ(i,attr.getZ(i)+Math.cos(t*0.36+phase[i])*p.drift*dt*0.035);
    }
    attr.needsUpdate=true;
  }};
}

// ---- highlights ----
const hlGeo=new THREE.PlaneGeometry(CFG.TILE*0.94,CFG.TILE*0.94);
const targetRingGeo=new THREE.RingGeometry(0.42,0.54,72);
const hlMeshes=[];
let hlTex=null,hlTextures={};
function buildTileTex(fillA,fillB,strokeA,strokeB,cornerA,glowA,lw=1.45,cornerLen=13){ const s=96,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');
  const pad=10,w=s-pad*2,r=13;
  const rr=(px,py,pw,ph,rad)=>{x.beginPath();x.moveTo(px+rad,py);x.arcTo(px+pw,py,px+pw,py+ph,rad);x.arcTo(px+pw,py+ph,px,py+ph,rad);x.arcTo(px,py+ph,px,py,rad);x.arcTo(px,py,px+pw,py,rad);x.closePath();};
  const grad=x.createLinearGradient(0,pad,0,pad+w); grad.addColorStop(0,fillA); grad.addColorStop(0.58,fillB); grad.addColorStop(1,'rgba(255,246,218,0.06)');
  x.fillStyle=grad; rr(pad,pad,w,w,r); x.fill();
  x.shadowColor='rgba(12,8,3,.62)'; x.shadowBlur=0; x.lineWidth=lw+2.8; x.strokeStyle='rgba(14,10,5,.66)'; rr(pad+1,pad+1,w-2,w-2,r-1); x.stroke();
  x.shadowColor=glowA; x.shadowBlur=lw>2?14:9; x.lineWidth=lw; x.strokeStyle=strokeA; rr(pad+2,pad+2,w-4,w-4,r-2); x.stroke();
  x.shadowBlur=0; x.lineWidth=1.6; x.strokeStyle=strokeB; rr(pad+6,pad+6,w-12,w-12,r-5); x.stroke();
  if(cornerLen>0){ x.shadowBlur=0; x.lineWidth=Math.min(2.6,lw); x.strokeStyle=cornerA;
    const corners=[[pad+7,pad+7,1,1],[pad+w-7,pad+7,-1,1],[pad+7,pad+w-7,1,-1],[pad+w-7,pad+w-7,-1,-1]];
    for(const [cx,cy,sx,sy] of corners){ x.beginPath(); x.moveTo(cx,cy+sy*(cornerLen+3)); x.lineTo(cx,cy); x.lineTo(cx+sx*(cornerLen+3),cy); x.stroke(); } }
  const t=new THREE.CanvasTexture(c); t.anisotropy=4; t.needsUpdate=true; return t; }
function makeTileTex(){ hlTextures={
  range:buildTileTex('rgba(255,250,240,0.42)','rgba(220,215,200,0.24)','rgba(255,248,232,0.94)','rgba(80,78,68,0.72)','rgba(255,245,220,0.90)','rgba(240,235,210,0.56)',1.9,14),
  move:buildTileTex('rgba(214,246,232,0.46)','rgba(93,178,157,0.26)','rgba(210,255,238,0.97)','rgba(48,116,112,0.74)','rgba(220,255,236,0.92)','rgba(136,235,205,0.66)',2.1,16),
  path:buildTileTex('rgba(255,246,214,0.66)','rgba(232,196,110,0.44)','rgba(255,248,214,1.0)','rgba(110,84,30,0.92)','rgba(255,244,200,1.0)','rgba(250,214,130,0.90)',2.8,20),
  hover:buildTileTex('rgba(255,250,220,0.58)','rgba(231,215,155,0.38)','rgba(255,248,195,1.0)','rgba(92,83,46,0.95)','rgba(255,252,200,1.0)','rgba(248,228,160,0.94)',3.2,24),
  target:buildTileTex('rgba(255,198,150,0.62)','rgba(200,70,56,0.42)','rgba(255,222,165,1.0)','rgba(110,30,26,0.96)','rgba(255,200,130,1.0)','rgba(255,120,80,0.95)',3.4,26),
  target_ally:buildTileTex('rgba(210,255,220,0.58)','rgba(110,200,130,0.38)','rgba(230,255,238,1.0)','rgba(40,100,60,0.96)','rgba(230,255,232,1.0)','rgba(150,240,170,0.92)',3.2,24),
  aoe:buildTileTex('rgba(255,250,240,0.38)','rgba(220,215,200,0.20)','rgba(255,248,232,0.90)','rgba(80,78,68,0.66)','rgba(255,245,220,0.86)','rgba(240,235,210,0.52)',1.7,12),
  range_max:buildTileTex('rgba(255,243,180,0.52)','rgba(230,210,100,0.32)','rgba(255,238,140,0.99)','rgba(120,100,30,0.84)','rgba(255,240,160,0.96)','rgba(255,225,100,0.74)',2.5,18),
  invalid:buildTileTex('rgba(160,156,122,0.20)','rgba(94,98,83,0.10)','rgba(186,186,148,0.66)','rgba(63,68,54,0.52)','rgba(176,176,132,0.56)','rgba(130,130,104,0.28)',1.4,0)
}; hlTex=hlTextures.range; }
function clearHL(){ for(const m of hlMeshes){ hlGroup.remove(m); m.material.dispose(); } hlMeshes.length=0; }
function addHL(gx,gz,color,op=0.45,kind='range'){ const c=cellAt(gx,gz); if(!c)return; const boost=kind==='target'||kind==='target_ally'?1.40:(kind==='hover'?1.36:(kind==='path'?1.36:(kind==='move'?1.34:(kind==='range_max'?1.30:(kind==='aoe'?1.22:(kind==='invalid'?1.16:1.26)))))),finalOp=Math.min(1,op*boost);
  const m=new THREE.Mesh(hlGeo,new THREE.MeshBasicMaterial({map:hlTextures[kind]||hlTex,color,transparent:true,opacity:finalOp,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.NormalBlending,fog:false,toneMapped:false}));
  const ro=kind==='hover'?COMBAT_RENDER_LAYERS.TILE_TARGET+1:(kind==='target'||kind==='target_ally'?COMBAT_RENDER_LAYERS.TILE_TARGET:(kind==='aoe'||kind==='path'?COMBAT_RENDER_LAYERS.TILE_ACTION+1:(kind==='range_max'?COMBAT_RENDER_LAYERS.TILE_ACTION+.5:COMBAT_RENDER_LAYERS.TILE_ACTION))),yOff=kind==='hover'?0.072:(kind==='target'||kind==='target_ally'?0.070:0.068);
  m.rotation.x=-Math.PI/2; m.position.set(wX(gx),c.topY+yOff,wZ(gz)); m.renderOrder=ro; m.userData.baseOp=finalOp; m.userData.pulse=kind==='target'||kind==='target_ally'||kind==='hover'?0.018:(kind==='aoe'?0.028:(kind==='range_max'?0.016:(kind==='invalid'?0.006:0.012))); hlGroup.add(m); hlMeshes.push(m); return m; }
function addRingHL(gx,gz,color,op=0.62,ringScale=1,cgx=null,cgz=null){ const c=cellAt(gx,gz); if(!c)return;
  const px=cgx!=null?wX(cgx):wX(gx), pz=cgz!=null?wZ(cgz):wZ(gz);
  const u=new THREE.Mesh(targetRingGeo,new THREE.MeshBasicMaterial({color:0x0a0603,transparent:true,opacity:Math.min(.76,op*.76),depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.NormalBlending,fog:false,toneMapped:false}));
  u.rotation.x=-Math.PI/2; u.position.set(px,c.topY+0.094,pz); u.renderOrder=COMBAT_RENDER_LAYERS.TILE_TARGET+1.5; u.scale.setScalar(ringScale); u.userData.baseOp=Math.min(.76,op*.76); u.userData.pulse=0.026; hlGroup.add(u); hlMeshes.push(u);
  const m=new THREE.Mesh(targetRingGeo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:Math.min(1,op*1.12),depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.NormalBlending,fog:false,toneMapped:false}));
  m.rotation.x=-Math.PI/2; m.position.set(px,c.topY+0.100,pz); m.renderOrder=COMBAT_RENDER_LAYERS.TILE_TARGET+2; m.scale.setScalar(ringScale); m.userData.baseOp=Math.min(1,op*1.12); m.userData.pulse=0.04; hlGroup.add(m); hlMeshes.push(m); return m; }
function cellKey(gx,gz){ return gx+','+gz; }
function addInvalidTiles(valid,skipActive=false){ if(!GRID_DEBUG_ENABLED)return; for(let gx=0;gx<CFG.W;gx++)for(let gz=0;gz<CFG.D;gz++){ if(valid.has(cellKey(gx,gz)))continue; if(skipActive&&G.active&&G.active.gx===gx&&G.active.gz===gz)continue; addHL(gx,gz,0x7d8066,COMBAT_PRESENTATION.arena.invalidTileOpacity,'invalid'); } }

// cursor ring
let cursorMesh=null,cursorUnderMesh=null;
function buildCursor(){ const ug=new THREE.RingGeometry(0.34,0.54,72),g=new THREE.RingGeometry(0.39,0.5,72); cursorUnderMesh=new THREE.Mesh(ug,new THREE.MeshBasicMaterial({color:0x080604,transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false})); cursorUnderMesh.rotation.x=-Math.PI/2; cursorUnderMesh.renderOrder=COMBAT_RENDER_LAYERS.TILE_TARGET+2.5; cursorUnderMesh.visible=false; scene.add(cursorUnderMesh); cursorMesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:.96,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false})); cursorMesh.rotation.x=-Math.PI/2; cursorMesh.renderOrder=COMBAT_RENDER_LAYERS.TILE_TARGET+3; cursorMesh.visible=false; scene.add(cursorMesh); }
function hoverState(c){ if(!c)return'invalid'; if(G.mode==='deploy')return G.deployZone&&G.deployZone.some(z=>z.gx===c.gx&&z.gz===c.gz)?'move':'invalid'; if(G.mode==='move')return G.reach&&G.reach.list.some(t=>t.gx===c.gx&&t.gz===c.gz)&&!(G.active&&G.active.gx===c.gx&&G.active.gz===c.gz)?'move':'invalid'; if(G.mode==='target'){ if(!G.pending||!G.pending.keys.has(cellKey(c.gx,c.gz)))return'invalid'; const occ=c.occupant; if(!occ||!G.active)return'hover'; const sp=G.pending.spec; if(sp&&(sp.heal||sp.support||sp.revive||sp.cure))return occ.team===G.active.team?'target_ally':'hover'; return occ.team!==G.active.team?'target':'hover'; } return c.occupant&&G.active&&c.occupant.team!==G.active.team?'target':'hover'; }
function moveCursor(gx,gz){ const c=cellAt(gx,gz); if(!c){cursorMesh.visible=false;if(cursorUnderMesh)cursorUnderMesh.visible=false;return;} const st=hoverState(c),col=st==='target'?0xff7364:(st==='target_ally'?0x7edf7a:(st==='move'?0x82dfff:(st==='invalid'?0xb7ad83:0xfff0c8))),op=st==='invalid' ? COMBAT_PRESENTATION.arena.invalidTileOpacity+.2 : (st==='target'||st==='target_ally' ? 1 : .95),sc=st==='target'||st==='target_ally'?1.26:(st==='invalid'?1:1.12); cursorMesh.visible=true; cursorMesh.material.color.setHex(col); cursorMesh.material.opacity=op; cursorMesh.scale.setScalar(sc); cursorMesh.position.set(wX(gx),c.topY+0.06,wZ(gz)); if(cursorUnderMesh){cursorUnderMesh.visible=true; cursorUnderMesh.material.opacity=st==='invalid' ? .46 : .66; cursorUnderMesh.scale.setScalar(sc); cursorUnderMesh.position.copy(cursorMesh.position);} }

// ============================= SKILLS =============================
// Legacy skill definitions for enemy/boss units not yet migrated to the new class system.
const LEGACY_SKILLS={
  whirl:{name:'Coup Tournoyant',ap:4,type:'phys',power:12,range:[0,0],radius:1,self:true,offensive:true,acc:0.95,desc:'Frappe les unités autour du lanceur, sans toucher le lanceur.'},
  bulwark:{name:'Rempart',ap:3,type:'buff',power:0,range:[0,0],radius:1.3,self:true,support:true,status:'barrier',statusTurns:3,desc:'Barrière : +END aux alliés proches (3 tours).'},
  provoke:{name:'Provocation',ap:3,type:'debuff',power:0,range:[1,2],radius:1.5,offensive:true,acc:1,status:'taunt',statusTurns:2,desc:'Force les ennemis proches à vous cibler (2 tours).'},
  weaken:{name:'Flèche Affaiblissante',ap:3,type:'phys',power:7,range:[2,3],radius:0,offensive:true,acc:0.9,status:'slow',statusTurns:2,desc:'Tir unique + Ralentissement.'},
  blind_shot:{name:'Tir Aveuglant',ap:4,type:'phys',power:6,range:[2,4],radius:0,offensive:true,acc:0.9,status:'blind',statusTurns:3,desc:'Tir qui réduit la précision (3 tours).'},
  pierce_shot:{name:'Tir Perçant',ap:4,type:'phys',power:11,range:[2,4],radius:1,shape:'line',offensive:true,acc:0.9,desc:'Flèche traversante alignée sur la cible (ligne).'},
  fireball:{name:'Boule de Feu',ap:5,type:'mag',power:16,range:[2,4],radius:1,offensive:true,acc:0.85,status:'burn',statusTurns:2,desc:'Explosion de feu en zone (touche les alliés).'},
  flame_wave:{name:'Vague de Flammes',ap:4,type:'mag',power:13,range:[1,1],radius:1.6,shape:'cone',offensive:true,acc:0.9,status:'burn',statusTurns:2,desc:'Cône de feu devant le lanceur (touche les alliés).'},
  bolt:{name:'Éclair Sombre',ap:5,type:'mag',power:12,range:[1,4],radius:1,offensive:true,acc:0.9,desc:'Décharge magique en zone.'},
  curse:{name:'Malédiction',ap:3,type:'debuff',power:0,range:[1,4],radius:1,offensive:true,acc:1,status:'curse',statusTurns:3,desc:'Réduit la défense (END) des ennemis (zone, 3 tours).'},
  heal:{name:'Lumière Salvatrice',ap:3,type:'heal',power:1.2,range:[0,3],radius:1,support:true,desc:'Soigne les alliés dans la zone.'},
  regen:{name:'Régénération',ap:4,type:'buff',power:0,range:[0,3],radius:1,support:true,status:'regen',statusTurns:3,desc:'Régénère les PV des alliés chaque tour (3 tours).'},
  bless:{name:'Bénédiction',ap:4,type:'buff',power:0,range:[0,3],radius:1,support:true,status:'boost',statusTurns:3,desc:'+FOR/+MAG aux alliés (3 tours).'},
  revive:{name:'Résurrection',ap:5,type:'revive',power:0.5,range:[1,1],radius:0,support:true,desc:'Relève un allié K.O. à 50% PV.'},
  heavy:{name:'Coup Lourd',ap:4,type:'phys',power:11,range:[1,1],radius:1,offensive:true,acc:0.95,status:'slow',statusTurns:1,desc:'Choc de zone qui ralentit (1 tour).'},
  blink:{name:'Clignotement',ap:3,type:'move',mode:'teleport',dest:true,range:[2,3],radius:0,desc:'Se repositionne instantanément sur une case libre.'},
  leap:{name:'Bond',ap:3,type:'move',mode:'leap',dest:true,range:[2,3],radius:0,desc:'Repositionnement rapide vers une case libre.'},
  charge:{name:'Charge',ap:4,type:'move',mode:'dash',dest:true,range:[2,3],radius:0,power:8,impact:{status:'slow',statusTurns:1},desc:'Charge en ligne droite et ralentit pres de l arrivee.'},
};
// Build SKILLS: start with legacy fallbacks, then override with new SkillDefinitions from skills.ts
const SKILLS={...LEGACY_SKILLS};
for(const [id,def] of SKILL_MAP){ SKILLS[id]={...def,desc:def.description}; }

// ============================= UNIT DEFINITIONS =============================
const DEFS=[
  {team:'player',kind:'knight', name:'Chevalier',className:'Guerrier',portrait:'/assets/characters/pixel/masters/alistair.png',hp:140,str:20,mag:3, end:18,dex:9, cha:10,mov:2, weapons:[{name:'Épée',icon:'⚔️',type:'phys',min:1,max:1,power:10,crit:0.10,acc:0.95}], skills:['w_break_guard','w_charge','w_whirl','w_lion_surge'], gx:0,gz:0},
  {team:'player',kind:'cleric', name:'Clerc',className:'Mage Blanc',portrait:'/assets/characters/pixel/masters/white_mage.png',    hp:100,str:6, mag:22,end:10,dex:11,cha:18,mov:2, weapons:[{name:'Masse',icon:'🔨',type:'phys',weaponType:'crosier',min:1,max:1,power:8,crit:0.06,acc:0.92}], skills:['w_salvation','w_purify','w_sanctuary','w_miracle'], gx:0,gz:1},
  {team:'player',kind:'mage',   name:'Mage',className:'Mage Noir',portrait:'/assets/characters/pixel/masters/dark_mage.png',     hp:75, str:5, mag:28,end:7, dex:12,cha:14,mov:2, weapons:[{name:'Bâton',icon:'🪄',type:'phys',min:1,max:1,power:8,crit:0.06,acc:0.95}], skills:['n_dark_bolt','n_teleport','n_flame_wave','n_dark_meteor'], gx:1,gz:2},
  {team:'player',kind:'archer', name:'Archère',className:'Archer',portrait:'/assets/characters/pixel/masters/archer.png',  hp:90, str:14,mag:3, end:9, dex:22,cha:10,mov:3, weapons:[{name:'Arc',icon:'🏹',type:'phys',min:2,max:4,power:9,crit:0.10,acc:0.92}], skills:['a_precise_shot','a_hawk_leap','a_arrow_rain','a_zenith_arrow'], gx:1,gz:3},
  {team:'player',kind:'knight', name:'Paladin',className:'Paladin',portrait:'/assets/characters/pixel/archive/non-demo/aldric.png',hp:140,str:16,mag:14,end:17,dex:9, cha:14,mov:2,weapons:[{name:'Lame sainte',icon:'⚔',type:'phys',min:1,max:1,power:10,crit:0.06,acc:0.93}],skills:['p_holy_strike','p_interpose','p_oathwall','p_radiant_judgement'],gx:0,gz:2},
  {team:'player',kind:'darkmage',name:'Morvan',className:'Chevalier Noir',portrait:'/assets/characters/pixel/archive/non-demo/morvan.png',hp:130,str:18,mag:15,end:14,dex:11,cha:8,mov:2,weapons:[{name:'Lame maudite',icon:'⚔',type:'phys',min:1,max:1,power:11,crit:0.08,acc:0.92}],skills:['d_cursed_blade','d_void_step','d_blood_pact','d_devouring_eclipse'],gx:0,gz:3},
  {team:'player',kind:'mage',   name:'Lyra',className:'Mage Rouge',portrait:'/assets/characters/pixel/archive/non-demo/lyra.png',hp:90,str:12,mag:21,end:9, dex:13,cha:14,mov:2,weapons:[{name:'Bâton rouge',icon:'✦',type:'mag',min:1,max:2,power:9,crit:0.06,acc:0.95}],skills:['r_arcane_blade','r_rune_step','r_scarlet_circle','r_perfect_duality'],gx:1,gz:0},
  {team:'player',kind:'cleric', name:'Eldwin',className:'Enchanteur',portrait:'/assets/characters/pixel/archive/non-demo/eldwin.png',hp:85,str:5,mag:23,end:9, dex:12,cha:20,mov:2,weapons:[{name:'Sceau',icon:'✦',type:'phys',min:1,max:1,power:7,crit:0.04,acc:0.94}],skills:['e_vigor_rune','e_transpose','e_binding_seal','e_absolute_harmony'],gx:1,gz:1},
  {team:'player',kind:'rogue',  name:'Talon',className:'Ninja',portrait:'/assets/characters/pixel/archive/non-demo/talon.png',hp:100,str:15,mag:10,end:10,dex:26,cha:10,mov:3,weapons:[{name:'Dague',icon:'†',type:'phys',min:1,max:1,power:8,crit:0.20,acc:0.95}],skills:['ni_venom_blade','ni_shadow_step','ni_smoke_bomb','ni_silent_assassin'],gx:2,gz:0},
  {team:'player',kind:'archer', name:'Gunnar',className:'Artilleur',portrait:'/assets/characters/pixel/archive/non-demo/gunnar.png',hp:100,str:15,mag:4,end:11,dex:19,cha:8,mov:2,weapons:[{name:'Arbalète',icon:'⌁',type:'phys',min:2,max:4,power:10,crit:0.08,acc:0.93}],skills:['ar_calibrated_shot','ar_explosive_retreat','ar_incendiary_grenade','ar_artillery_barrage'],gx:2,gz:1},
  {team:'foe',kind:'brigand', name:'Brigand',className:'Brigand',portrait:'/assets/characters/pixel/masters/serpent_raider.png',  hp:85, str:13,mag:3, end:10,dex:16,cha:6, mov:2, weapons:[{name:'Dague',icon:'🗡️',type:'phys',min:1,max:1,power:9,crit:0.18,acc:0.95}], skills:[], ai:'aggressive', gx:6,gz:0},
  {team:'foe',kind:'brigand', name:'Brigand',className:'Brigand',portrait:'/assets/characters/pixel/masters/serpent_raider.png',  hp:85, str:13,mag:3, end:10,dex:16,cha:6, mov:2, weapons:[{name:'Dague',icon:'🗡️',type:'phys',min:1,max:1,power:9,crit:0.18,acc:0.95}], skills:[], ai:'aggressive', gx:6,gz:3},
  {team:'foe',kind:'brute',   name:'Brute',className:'Brute',portrait:'/assets/characters/pixel/masters/serpent_brute.png',    hp:130,str:19,mag:3, end:17,dex:6, cha:5, mov:2, weapons:[{name:'Massue',icon:'🏏',type:'phys',min:1,max:1,power:13,crit:0.05,acc:0.85}], skills:['enemy_heavy_strike'], ai:'guardian', gx:7,gz:1},
  {team:'foe',kind:'darkmage',name:'Mage Noir',className:'Mage Noir',portrait:'/assets/characters/pixel/masters/serpent_oracle.png',hp:75, str:4, mag:20,end:9, dex:12,cha:8, mov:2, weapons:[{name:'Bâton',icon:'🪄',type:'mag',min:1,max:3,power:8,crit:0.05,acc:0.95}], skills:['enemy_dark_bolt','enemy_hex'], ai:'cautious', gx:7,gz:2}
];

const BOSS_DEFS=[
  // Final audit 2026-11-11 (OD-2026-11-11-E, B1 and B4): every boss has a heavy skill and a heavy + ultimate pair of its own, and
  // each ultimate strikes with its boss's strong stat. Since OD-2026-11-13-F (C3, C4) the magic bosses strike with a magic heavy
  // attack of their own (Foudre Céleste, Sentence, Serment rompu, Étreinte de la brèche), so Maelor no longer shares the
  // Prophète's pair, and the Demon fights with Gel and Frappe du Titan.
  {team:'foe',kind:'brute',name:'Général Serpent',className:'Général Serpent',portrait:'/assets/characters/pixel/masters/serpent_general_boss.png',hp:450,str:30,mag:8,end:24,dex:9,cha:12,mov:0,weapons:[{name:'Lame Serpent',icon:'⚔️',type:'phys',min:1,max:2,power:18,crit:0.08,acc:0.9}],skills:['enemy_hex','boss_guard','boss_quake','boss_flurry'],ai:'aggressive',gx:5,gz:1,size:2,immobile:true,boss:true},
  {team:'foe',kind:'knight',name:'Champion du Lion',className:'Champion du Lion',portrait:'/assets/characters/pixel/masters/lion_champion.png',hp:520,str:28,mag:6,end:27,dex:10,cha:16,mov:0,weapons:[{name:'Lame du Lion',icon:'⚔️',type:'phys',min:1,max:2,power:16,crit:0.06,acc:0.92}],skills:['enemy_heavy_strike','boss_guard','boss_quake','boss_execution'],ai:'guardian',gx:5,gz:1,size:2,immobile:true,boss:true}
,
  // Set 1.20.0, post-demo Lot 1 — DRAFT bosses of the Bear plateau, named by the fights they lead (combatIds). Their
  // sprites are PROVISIONAL stand-ins (existing masters) until their Character V2 masters exist; every skill is an
  // existing one with its procedural FX signature, so no new FX is needed. Demo fights never match these combatIds.
  {team:'foe',kind:'brute',name:'Chef des mineurs du Corbeau',className:'Chef des mineurs',portrait:'/assets/characters/pixel/post-demo/bear/raven_miner_chief.png',hp:420,str:27,mag:4,end:22,dex:7,cha:8,mov:0,weapons:[{name:'Marteau de guerre',icon:'◆',type:'phys',min:1,max:2,power:16,crit:0.06,acc:0.88}],skills:['enemy_heavy_strike','boss_guard','boss_quake','boss_slam'],ai:'guardian',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['bear_mines_defense','bear_mines_seizure']},
  {team:'foe',kind:'brigand',name:'Maître Espion du Corbeau',className:'Maître Espion',portrait:'/assets/characters/pixel/post-demo/bear/raven_master_spy.png',hp:460,str:24,mag:10,end:18,dex:24,cha:12,mov:0,weapons:[{name:'Épée du Maître Espion',icon:'⚔',type:'phys',min:2,max:3,power:15,crit:0.2,acc:0.95}],skills:['enemy_binding_shot','boss_fortify','boss_pin','boss_execution'],ai:'aggressive',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['bear_master_spy']},
  {team:'foe',kind:'knight',name:'Ancien Ours Borin',className:'Ancien Ours',portrait:'/assets/characters/pixel/post-demo/bear/borin.png',hp:540,str:29,mag:4,end:28,dex:8,cha:16,mov:0,weapons:[{name:'Marteau de l’Ours',icon:'◆',type:'phys',min:1,max:2,power:17,crit:0.06,acc:0.9}],skills:['enemy_heavy_strike','boss_guard','boss_quake','boss_titan_slam'],ai:'guardian',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['bear_borin']},
  // Set 1.20.0, post-demo Lot 2 — bosses of the Dragon plateau, chosen by their combatIds; existing skills only, as for the
  // Bear. Final sprites (OD-2026-11-11-F, F1, integrated 2026-11-12).
  {team:'foe',kind:'brute',name:'Chef du Clan du Loup',className:'Chef du Loup',portrait:'/assets/characters/pixel/post-demo/dragon/wolf_chief.png',hp:440,str:28,mag:4,end:22,dex:9,cha:9,mov:0,weapons:[{name:'Grande hache',icon:'⚔',type:'phys',min:1,max:2,power:16,crit:0.08,acc:0.88}],skills:['enemy_heavy_strike','boss_fortify','boss_pin','boss_slam'],ai:'aggressive',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['dragon_lair_assault','dragon_lair_seizure']},
  {team:'foe',kind:'darkmage',name:'Chaman des Ombres',className:'Chaman des Ombres',portrait:'/assets/characters/pixel/post-demo/dragon/shadow_shaman.png',hp:470,str:8,mag:28,end:18,dex:13,cha:16,mov:0,weapons:[{name:'Onde froide',icon:'✦',type:'mag',min:2,max:3,power:16,crit:0.08,acc:0.92}],skills:['enemy_dark_bolt','boss_guard','boss_freeze','boss_apocalypse'],ai:'cautious',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['dragon_shadow_shaman']},
  {team:'foe',kind:'darkmage',name:'Ancien Dragon Kaelen',className:'Ancien Dragon',portrait:'/assets/characters/pixel/post-demo/dragon/kaelen.png',hp:560,str:22,mag:26,end:26,dex:10,cha:18,mov:0,weapons:[{name:'Bâton du Dragon',icon:'✦',type:'mag',min:1,max:3,power:17,crit:0.06,acc:0.92}],skills:['enemy_dragon_breath','boss_regen','boss_celestial_bolt','boss_inferno'],ai:'guardian',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['dragon_kaelen']},
  // Set 1.20.0, post-demo Lot 3 — bosses of the Scorpion plateau, chosen by their combatIds; existing skills only, as for
  // the Bear and the Dragon. Final sprites (OD-2026-11-11-F, F1, integrated 2026-11-12).
  {team:'foe',kind:'knight',name:'Chef des gardiens du Phénix',className:'Chef des gardiens',portrait:'/assets/characters/pixel/post-demo/scorpion/phoenix_guardian_chief.png',hp:440,str:27,mag:10,end:24,dex:8,cha:10,mov:0,weapons:[{name:'Lance de flamme',icon:'↟',type:'phys',min:1,max:2,power:16,crit:0.06,acc:0.9}],skills:['enemy_heavy_strike','boss_regen','boss_pin','boss_titan_slam'],ai:'guardian',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['scorpion_temple_assault','scorpion_temple_seizure']},
  {team:'foe',kind:'darkmage',name:'Prophète des Ombres',className:'Prophète des Ombres',portrait:'/assets/characters/pixel/post-demo/scorpion/shadow_prophet.png',hp:470,str:6,mag:28,end:18,dex:14,cha:18,mov:0,weapons:[{name:'Onde froide',icon:'✦',type:'mag',min:2,max:3,power:16,crit:0.08,acc:0.92}],skills:['enemy_hex','boss_fortify','boss_freeze','boss_inferno'],ai:'cautious',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['scorpion_shadow_prophet']},
  {team:'foe',kind:'darkmage',name:'Grand Inquisiteur',className:'Grand Inquisiteur',portrait:'/assets/characters/pixel/post-demo/scorpion/grand_inquisitor.png',hp:560,str:16,mag:28,end:24,dex:14,cha:18,mov:0,weapons:[{name:'Bâton de l’Inquisiteur',icon:'✦',type:'mag',min:1,max:3,power:17,crit:0.08,acc:0.92}],skills:['enemy_dark_bolt','boss_regen','boss_sentence','boss_apocalypse'],ai:'guardian',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['scorpion_inquisitor']},
  // Set 1.20.0, post-demo Lot 4 — DRAFT bosses of the final act, chosen by their combatIds; the breach's two bosses also
  // by their phase (COMBAT_AND_VFX "Boss phases"). Existing skills only. Final sprites (OD-2026-11-11-F, F1, integrated
  // 2026-11-13); Maelor keeps his approved master.
  {team:'foe',kind:'brute',name:'Champion du Serpent',className:'Champion du Serpent',portrait:'/assets/characters/pixel/post-demo/finale/serpent_champion.png',hp:480,str:29,mag:8,end:24,dex:10,cha:12,mov:0,weapons:[{name:'Lame Serpent',icon:'⚔',type:'phys',min:1,max:2,power:17,crit:0.08,acc:0.9}],skills:['enemy_venom_strike','boss_fortify','boss_pin','boss_flurry'],ai:'aggressive',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['finale_serpent_final']},
  {team:'foe',kind:'brute',name:'Champion changé en démon',className:'Démon de la brèche',portrait:'/assets/characters/pixel/post-demo/finale/demon_champion.png',hp:520,str:30,mag:26,end:24,dex:9,cha:6,mov:0,weapons:[{name:'Griffes',icon:'◆',type:'phys',min:1,max:2,power:18,crit:0.06,acc:0.88}],skills:['enemy_hex','boss_regen','boss_freeze','boss_titan_slam'],ai:'aggressive',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['finale_arena_assault']},
  {team:'foe',kind:'darkmage',name:'Maelor',className:'Maelor',portrait:'/assets/characters/pixel/masters/maelor.png',hp:500,str:10,mag:28,end:20,dex:14,cha:18,mov:0,weapons:[{name:'Onde froide',icon:'✦',type:'mag',min:2,max:3,power:16,crit:0.08,acc:0.92}],skills:['enemy_dark_bolt','boss_fortify','boss_broken_oath','boss_inferno'],ai:'cautious',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['finale_breach'],phase:1},
  {team:'foe',kind:'darkmage',name:'Entité de la brèche',className:'Entité',portrait:'/assets/characters/pixel/post-demo/finale/breach_entity.png',hp:620,str:20,mag:30,end:26,dex:12,cha:20,mov:0,weapons:[{name:'Onde froide',icon:'✦',type:'mag',min:2,max:3,power:18,crit:0.08,acc:0.92}],skills:['enemy_hex','boss_regen','boss_breach_grip','boss_apocalypse'],ai:'guardian',gx:5,gz:1,size:2,immobile:true,boss:true,combatIds:['finale_breach'],phase:2}
];
// The 2x2 footprint occupies the rightmost two columns (6 and 7).
for(const bossDef of BOSS_DEFS){ bossDef.gx=6; bossDef.gz=1; }

const BOSS_PORTRAITS={
  serpent_captain:'/assets/characters/pixel/masters/serpent_general_boss.png',
  serpent_general_boss:'/assets/characters/pixel/masters/serpent_general_boss.png',
  alaric:'/assets/characters/pixel/masters/alaric.png',
  lion_chief:'/assets/characters/pixel/masters/lion_champion.png'
};
const BOSS_ESCORTS={
  serpent_captain:[],
  lion_chief:[]
};

const VISUAL_UNIT_TEMPLATES={
  serpent_raider:{team:'foe',kind:'brigand', name:'Pillard Serpent',className:'Pillard Serpent',portrait:'/assets/characters/pixel/masters/serpent_raider.png',hp:85,str:13,mag:3,end:10,dex:16,cha:6,mov:2,weapons:[{name:'Dague',icon:'†',type:'phys',min:1,max:1,power:9,crit:0.18,acc:0.95}],skills:['enemy_binding_shot'],ai:'aggressive'},
  serpent_brute:{team:'foe',kind:'brute',name:'Brute Serpent',className:'Brute Serpent',portrait:'/assets/characters/pixel/masters/serpent_brute.png',hp:130,str:19,mag:3,end:17,dex:6,cha:5,mov:2,weapons:[{name:'Massue',icon:'◆',type:'phys',min:1,max:1,power:13,crit:0.05,acc:0.85}],skills:['enemy_heavy_strike'],ai:'guardian'},
  serpent_oracle:{team:'foe',kind:'darkmage',name:'Oracle Serpent',className:'Oracle Serpent',portrait:'/assets/characters/pixel/masters/serpent_oracle.png',hp:75,str:4,mag:20,end:9,dex:12,cha:8,mov:2,weapons:[{name:'Bâton',icon:'✦',type:'mag',min:1,max:3,power:8,crit:0.05,acc:0.95}],skills:['enemy_dark_bolt','enemy_hex'],ai:'cautious'},
  village_militia_spearman:{team:'foe',kind:'brigand',name:'Milicien de Bois-Clair',className:'Milicien lancier',portrait:'/assets/characters/pixel/masters/village_militia_spearman.png',hp:105,str:15,mag:2,end:13,dex:11,cha:8,mov:2,weapons:[{name:'Lance de milice',icon:'↟',type:'phys',min:1,max:2,power:9,crit:0.06,acc:0.92}],skills:[],ai:'guardian'},
  village_militia_slinger:{team:'foe',kind:'brigand',name:'Frondeur de Bois-Clair',className:'Milicien frondeur',portrait:'/assets/characters/pixel/masters/village_militia_slinger.png',hp:82,str:12,mag:2,end:9,dex:18,cha:8,mov:2,weapons:[{name:'Fronde',icon:'⌁',type:'phys',min:2,max:3,power:8,crit:0.10,acc:0.91}],skills:[],ai:'cautious'},
  serpent_elite_raider:{team:'foe',kind:'brigand', name:'Duelliste Serpent',className:'Duelliste Serpent',portrait:'/assets/characters/pixel/masters/serpent_duelist_elite.png',hp:300,str:22,mag:5,end:14,dex:20,cha:8,mov:0,weapons:[{name:'Lames volantes',icon:'†',type:'phys',min:2,max:3,power:13,crit:0.22,acc:0.95}],skills:['enemy_binding_shot','boss_fortify','boss_pin','boss_flurry'],ai:'aggressive',size:2,immobile:true,elite:true},
  serpent_elite_brute:{team:'foe',kind:'brute',name:'Massacreur Serpent',className:'Massacreur Serpent',portrait:'/assets/characters/pixel/masters/serpent_elite_brute.png',hp:380,str:28,mag:3,end:23,dex:5,cha:7,mov:0,weapons:[{name:'Lance-masse',icon:'◆',type:'phys',min:2,max:3,power:17,crit:0.06,acc:0.84}],skills:['enemy_venom_strike','boss_guard','boss_quake','boss_slam'],ai:'guardian',size:2,immobile:true,elite:true},
  serpent_duelist_elite:{team:'foe',kind:'brigand',name:'Duelliste Serpent',className:'Duelliste Serpent',portrait:'/assets/characters/pixel/masters/serpent_duelist_elite.png',hp:320,str:23,mag:5,end:15,dex:22,cha:8,mov:0,weapons:[{name:'Lames de jet',icon:'†',type:'phys',min:2,max:4,power:14,crit:0.24,acc:0.96}],skills:['enemy_binding_shot','boss_fortify','boss_pin','boss_flurry'],ai:'aggressive',size:2,immobile:true,elite:true},
  wolf:{team:'foe',kind:'brigand',name:'Loup',className:'Loup',portrait:'/assets/characters/pixel/masters/wolf.png',hp:80,str:13,mag:2,end:9,dex:20,cha:4,mov:3,weapons:[{name:'Morsure',icon:'◆',type:'phys',min:1,max:1,power:10,crit:0.12,acc:0.94}],skills:[],ai:'aggressive'},
  venom_serpent:{team:'foe',kind:'brigand',name:'Serpent venimeux',className:'Serpent venimeux',portrait:'/assets/characters/pixel/masters/venom_serpent.png',hp:90,str:12,mag:6,end:10,dex:15,cha:4,mov:2,weapons:[{name:'Crochets',icon:'◆',type:'phys',min:1,max:1,power:9,crit:0.1,acc:0.93}],skills:['enemy_venom_strike','enemy_hex'],ai:'cautious'},
  forest_spider:{team:'foe',kind:'brigand',name:'Araignee forestiere',className:'Araignee forestiere',portrait:'/assets/characters/pixel/masters/forest_spider.png',hp:68,str:11,mag:4,end:8,dex:19,cha:3,mov:3,weapons:[{name:'Mandibules',icon:'◆',type:'phys',min:1,max:1,power:8,crit:0.12,acc:0.93}],skills:['enemy_binding_shot'],ai:'aggressive'},
  forest_badger:{team:'foe',kind:'brigand',name:'Blaireau',className:'Blaireau',portrait:'/assets/characters/pixel/masters/forest_badger.png',hp:88,str:14,mag:2,end:13,dex:12,cha:3,mov:2,weapons:[{name:'Griffes',icon:'◆',type:'phys',min:1,max:1,power:10,crit:0.1,acc:0.92}],skills:[],ai:'aggressive'},
  marsh_toad:{team:'foe',kind:'brute',name:'Crapaud toxique',className:'Crapaud toxique',portrait:'/assets/characters/pixel/masters/marsh_toad.png',hp:108,str:13,mag:8,end:16,dex:6,cha:3,mov:2,weapons:[{name:'Langue lourde',icon:'◆',type:'phys',min:1,max:2,power:8,crit:0.04,acc:0.88}],skills:['enemy_venom_strike'],ai:'guardian'},
  cave_rat:{team:'foe',kind:'brigand',name:'Rat geant',className:'Rat geant',portrait:'/assets/characters/pixel/masters/cave_rat.png',hp:65,str:10,mag:2,end:7,dex:22,cha:2,mov:3,weapons:[{name:'Morsure',icon:'◆',type:'phys',min:1,max:1,power:8,crit:0.16,acc:0.94}],skills:[],ai:'aggressive'},
  wild_boar:{team:'foe',kind:'brute',name:'Sanglier',className:'Sanglier',portrait:'/assets/characters/pixel/masters/wild_boar.png',hp:116,str:18,mag:2,end:16,dex:8,cha:3,mov:2,weapons:[{name:'Charge',icon:'◆',type:'phys',min:1,max:1,power:12,crit:0.08,acc:0.9}],skills:['enemy_heavy_strike'],ai:'guardian'},
  goblin:{team:'foe',kind:'brigand',name:'Gobelin',className:'Gobelin',portrait:'/assets/characters/pixel/masters/goblin.png',hp:70,str:11,mag:3,end:8,dex:18,cha:5,mov:3,weapons:[{name:'Lance rouillée',icon:'↟',type:'phys',min:1,max:2,power:8,crit:0.08,acc:0.9}],skills:[],ai:'aggressive'},
  skeleton:{team:'foe',kind:'knight',name:'Squelette',className:'Squelette',portrait:'/assets/characters/pixel/masters/skeleton.png',hp:105,str:16,mag:3,end:15,dex:8,cha:3,mov:2,weapons:[{name:'Épée rouillée',icon:'⚔',type:'phys',min:1,max:1,power:10,crit:0.05,acc:0.88}],skills:['enemy_heavy_strike'],ai:'guardian'},
  troll:{team:'foe',kind:'brute',name:'Troll',className:'Troll',portrait:'/assets/characters/pixel/archive/non-demo/troll.png',hp:190,str:25,mag:2,end:23,dex:4,cha:4,mov:2,weapons:[{name:'Tronc',icon:'◆',type:'phys',min:1,max:1,power:16,crit:0.04,acc:0.82}],skills:['enemy_heavy_strike','enemy_crush'],ai:'guardian'},
  young_wyrm:{team:'foe',kind:'brute',name:'Jeune Wyrm',className:'Jeune Wyrm',portrait:'/assets/characters/pixel/masters/young_dragon_elite.png',hp:160,str:22,mag:16,end:18,dex:10,cha:8,mov:2,weapons:[{name:'Souffle court',icon:'✦',type:'mag',min:1,max:2,power:14,crit:0.06,acc:0.88}],skills:['enemy_dark_bolt','enemy_dragon_breath'],ai:'cautious'},
  forest_troll_elite:{team:'foe',kind:'brute',name:'Troll forestier',className:'Troll forestier',portrait:'/assets/characters/pixel/masters/forest_troll_elite.png',hp:420,str:30,mag:2,end:25,dex:5,cha:5,mov:0,weapons:[{name:'Jet de pierre',icon:'◆',type:'phys',min:2,max:4,power:18,crit:0.04,acc:0.84}],skills:['enemy_hex','boss_guard','boss_quake','boss_slam'],ai:'guardian',size:2,immobile:true,elite:true},
  young_dragon_elite:{team:'foe',kind:'brute',name:'Jeune dragon',className:'Jeune dragon',portrait:'/assets/characters/pixel/masters/young_dragon_elite.png',hp:400,str:24,mag:20,end:20,dex:12,cha:10,mov:0,weapons:[{name:'Souffle emeraude',icon:'✦',type:'mag',min:2,max:4,power:17,crit:0.07,acc:0.9}],skills:['enemy_hex','boss_regen','boss_freeze','boss_inferno'],ai:'cautious',size:2,immobile:true,elite:true},
  undead_champion:{team:'foe',kind:'knight',name:'Champion mort-vivant',className:'Champion mort-vivant',portrait:'/assets/characters/pixel/archive/non-demo/undead_champion.png',hp:350,str:26,mag:8,end:23,dex:8,cha:6,mov:0,weapons:[{name:'Onde froide',icon:'✦',type:'mag',min:2,max:3,power:15,crit:0.08,acc:0.9}],skills:['enemy_hex','boss_guard','boss_quake','boss_execution'],ai:'guardian',size:2,immobile:true,elite:true},
  lion_champion:{team:'foe',kind:'knight',name:'Champion du Lion',className:'Champion du Lion',portrait:'/assets/characters/pixel/masters/lion_champion.png',hp:520,str:28,mag:6,end:27,dex:10,cha:16,mov:0,weapons:[{name:'Lame du Lion',icon:'⚔',type:'phys',min:1,max:2,power:16,crit:0.06,acc:0.92}],skills:['enemy_heavy_strike','boss_guard','boss_quake','boss_execution'],ai:'guardian',size:2,immobile:true,boss:true},
  // Set 1.20.0, post-demo Lot 1 — DRAFT enemy families of the Bear plateau (roadmap §3.2): the Raven's scouts and
  // miners, creatures corrupted near the dark vein, Borin's warriors. Final sprites (OD-2026-11-11-F, F1, accepted 2026-11-12).
  // Existing skills only, each with its procedural FX signature.
  raven_scout:{team:'foe',kind:'brigand',name:'Éclaireur du Corbeau',className:'Éclaireur du Corbeau',portrait:'/assets/characters/pixel/post-demo/bear/raven_scout.png',hp:82,str:12,mag:3,end:9,dex:18,cha:6,mov:3,weapons:[{name:'Épée d’éclaireur',icon:'⚔',type:'phys',min:1,max:2,power:8,crit:0.16,acc:0.94}],skills:['enemy_binding_shot'],ai:'aggressive'},
  raven_miner:{team:'foe',kind:'brute',name:'Mineur du Corbeau',className:'Mineur du Corbeau',portrait:'/assets/characters/pixel/post-demo/bear/raven_miner.png',hp:122,str:18,mag:2,end:16,dex:6,cha:5,mov:2,weapons:[{name:'Pic de mineur',icon:'◆',type:'phys',min:1,max:1,power:12,crit:0.05,acc:0.86}],skills:['enemy_heavy_strike'],ai:'guardian'},
  raven_foreman:{team:'foe',kind:'brute',name:'Contremaître du Corbeau',className:'Contremaître du Corbeau',portrait:'/assets/characters/pixel/post-demo/bear/raven_foreman.png',hp:360,str:26,mag:3,end:22,dex:6,cha:7,mov:0,weapons:[{name:'Épée de contremaître',icon:'⚔',type:'phys',min:2,max:3,power:16,crit:0.06,acc:0.84}],skills:['enemy_heavy_strike','boss_guard','boss_quake','boss_slam'],ai:'guardian',size:2,immobile:true,elite:true},
  corrupted_beast:{team:'foe',kind:'brute',name:'Bête corrompue',className:'Bête corrompue',portrait:'/assets/characters/pixel/post-demo/bear/corrupted_beast.png',hp:400,str:29,mag:6,end:24,dex:6,cha:4,mov:0,weapons:[{name:'Charge',icon:'◆',type:'phys',min:1,max:2,power:17,crit:0.06,acc:0.85}],skills:['enemy_venom_strike','boss_guard','boss_quake','boss_slam'],ai:'guardian',size:2,immobile:true,elite:true},
  depth_beast:{team:'foe',kind:'brute',name:'Bête des profondeurs',className:'Bête des profondeurs',portrait:'/assets/characters/pixel/post-demo/bear/depth_beast.png',hp:410,str:28,mag:8,end:25,dex:5,cha:4,mov:0,weapons:[{name:'Jet de pierre',icon:'◆',type:'phys',min:2,max:4,power:17,crit:0.04,acc:0.84}],skills:['enemy_hex','boss_guard','boss_quake','boss_slam'],ai:'guardian',size:2,immobile:true,elite:true},
  bear_warrior:{team:'foe',kind:'knight',name:'Guerrier de l’Ours',className:'Guerrier de l’Ours',portrait:'/assets/characters/pixel/post-demo/bear/bear_warrior.png',hp:128,str:18,mag:2,end:17,dex:9,cha:9,mov:2,weapons:[{name:'Lance de guerre',icon:'↟',type:'phys',min:1,max:1,power:12,crit:0.06,acc:0.9}],skills:['enemy_heavy_strike'],ai:'guardian'},
  // Set 1.20.0, post-demo Lot 2 — DRAFT enemy families of the Dragon plateau (roadmap §3.3): the Clan du Loup's raiders,
  // hunters and champion, a mountain wyrm under the Shadows' influence, Kaelen's guardians. Final sprites (OD-2026-11-11-F,
  // F1, integrated 2026-11-12).
  wolf_raider:{team:'foe',kind:'brigand',name:'Pillard du Loup',className:'Pillard du Loup',portrait:'/assets/characters/pixel/post-demo/dragon/wolf_raider.png',hp:88,str:14,mag:3,end:10,dex:17,cha:6,mov:3,weapons:[{name:'Hache courte',icon:'†',type:'phys',min:1,max:1,power:10,crit:0.14,acc:0.93}],skills:['enemy_heavy_strike'],ai:'aggressive'},
  wolf_hunter:{team:'foe',kind:'brigand',name:'Chasseur du Loup',className:'Chasseur du Loup',portrait:'/assets/characters/pixel/post-demo/dragon/wolf_hunter.png',hp:80,str:12,mag:2,end:9,dex:19,cha:6,mov:2,weapons:[{name:'Fronde',icon:'⌁',type:'phys',min:2,max:3,power:9,crit:0.1,acc:0.91}],skills:['enemy_binding_shot'],ai:'cautious'},
  wolf_champion:{team:'foe',kind:'brigand',name:'Champion du Loup',className:'Champion du Loup',portrait:'/assets/characters/pixel/post-demo/dragon/wolf_champion.png',hp:330,str:24,mag:5,end:15,dex:20,cha:8,mov:0,weapons:[{name:'Lames de jet',icon:'†',type:'phys',min:2,max:3,power:14,crit:0.2,acc:0.95}],skills:['enemy_binding_shot','boss_fortify','boss_pin','boss_flurry'],ai:'aggressive',size:2,immobile:true,elite:true},
  shadow_wyrm:{team:'foe',kind:'brute',name:'Wyrm corrompu',className:'Wyrm corrompu',portrait:'/assets/characters/pixel/post-demo/dragon/shadow_wyrm.png',hp:400,str:23,mag:20,end:20,dex:11,cha:8,mov:0,weapons:[{name:'Souffle court',icon:'✦',type:'mag',min:2,max:4,power:16,crit:0.06,acc:0.88}],skills:['enemy_hex','boss_regen','boss_freeze','boss_inferno'],ai:'cautious',size:2,immobile:true,elite:true},
  dragon_guardian:{team:'foe',kind:'knight',name:'Gardien du Dragon',className:'Gardien du Dragon',portrait:'/assets/characters/pixel/post-demo/dragon/dragon_guardian.png',hp:132,str:18,mag:8,end:18,dex:9,cha:10,mov:2,weapons:[{name:'Lance de milice',icon:'↟',type:'phys',min:1,max:2,power:12,crit:0.06,acc:0.9}],skills:['enemy_heavy_strike'],ai:'guardian'},
  // Set 1.20.0, post-demo Lot 3 — DRAFT enemy families of the Scorpion plateau (roadmap §3.4): the Clan du Phénix's temple
  // guardians and flame keepers, faithful lost under the Shadows' influence, the Grand Inquisiteur's scholars. Final sprites
  // (OD-2026-11-11-F, F1, integrated 2026-11-12).
  phoenix_guardian:{team:'foe',kind:'knight',name:'Gardien du Phénix',className:'Gardien du Phénix',portrait:'/assets/characters/pixel/post-demo/scorpion/phoenix_guardian.png',hp:128,str:17,mag:8,end:17,dex:10,cha:10,mov:2,weapons:[{name:'Lance du temple',icon:'↟',type:'phys',min:1,max:2,power:12,crit:0.06,acc:0.9}],skills:['enemy_heavy_strike'],ai:'guardian'},
  phoenix_flamekeeper:{team:'foe',kind:'knight',name:'Gardien de flamme',className:'Gardien de flamme',portrait:'/assets/characters/pixel/post-demo/scorpion/phoenix_flamekeeper.png',hp:390,str:22,mag:20,end:22,dex:9,cha:12,mov:0,weapons:[{name:'Flamme du temple',icon:'✦',type:'mag',min:1,max:3,power:16,crit:0.06,acc:0.9}],skills:['enemy_dragon_breath','boss_freeze','boss_regen','boss_inferno'],ai:'guardian',size:2,immobile:true,elite:true},
  shadow_zealot:{team:'foe',kind:'darkmage',name:'Fidèle égaré',className:'Fidèle égaré',portrait:'/assets/characters/pixel/post-demo/scorpion/shadow_zealot.png',hp:360,str:12,mag:24,end:20,dex:10,cha:6,mov:0,weapons:[{name:'Onde froide',icon:'✦',type:'mag',min:2,max:3,power:15,crit:0.08,acc:0.9}],skills:['enemy_dark_bolt','boss_fortify','boss_freeze','boss_apocalypse'],ai:'cautious',size:2,immobile:true,elite:true},
  // Set 1.20.0, post-demo Lot 4 — DRAFT enemy families of the final act (roadmap §3.6, §3.7): the rival clans' champions at
  // the Tournament and the demons of the breach, unnamed as the roadmap leaves them. Final sprites (OD-2026-11-11-F, F1,
  // integrated 2026-11-13).
  raven_champion:{team:'foe',kind:'brigand',name:'Champion du Corbeau',className:'Champion du Corbeau',portrait:'/assets/characters/pixel/post-demo/finale/raven_champion.png',hp:340,str:24,mag:6,end:16,dex:22,cha:9,mov:0,weapons:[{name:'Dagues du Corbeau',icon:'†',type:'phys',min:2,max:3,power:14,crit:0.2,acc:0.95}],skills:['enemy_binding_shot','boss_fortify','boss_pin','boss_flurry'],ai:'aggressive',size:2,immobile:true,elite:true},
  phoenix_champion:{team:'foe',kind:'knight',name:'Champion du Phénix',className:'Champion du Phénix',portrait:'/assets/characters/pixel/post-demo/finale/phoenix_champion.png',hp:360,str:23,mag:16,end:22,dex:10,cha:12,mov:0,weapons:[{name:'Lance du temple',icon:'↟',type:'phys',min:1,max:2,power:15,crit:0.06,acc:0.9}],skills:['enemy_heavy_strike','boss_pin','boss_regen','boss_inferno'],ai:'guardian',size:2,immobile:true,elite:true},
  breach_demon:{team:'foe',kind:'brute',name:'Démon de la brèche',className:'Démon de la brèche',portrait:'/assets/characters/pixel/post-demo/finale/breach_demon.png',hp:112,str:17,mag:10,end:13,dex:12,cha:4,mov:2,weapons:[{name:'Griffes',icon:'◆',type:'phys',min:1,max:1,power:11,crit:0.08,acc:0.9}],skills:['enemy_hex'],ai:'aggressive'},
  demon_brute:{team:'foe',kind:'brute',name:'Démon massif',className:'Démon massif',portrait:'/assets/characters/pixel/post-demo/finale/demon_brute.png',hp:420,str:30,mag:10,end:25,dex:6,cha:4,mov:0,weapons:[{name:'Griffes',icon:'◆',type:'phys',min:1,max:2,power:17,crit:0.06,acc:0.86}],skills:['enemy_hex','boss_guard','boss_quake','boss_slam'],ai:'guardian',size:2,immobile:true,elite:true},
  scorpion_scholar:{team:'foe',kind:'darkmage',name:'Érudit du Scorpion',className:'Érudit du Scorpion',portrait:'/assets/characters/pixel/post-demo/scorpion/scorpion_scholar.png',hp:84,str:4,mag:20,end:10,dex:12,cha:10,mov:2,weapons:[{name:'Bâton',icon:'✦',type:'mag',min:1,max:3,power:9,crit:0.05,acc:0.95}],skills:['enemy_dark_bolt','enemy_hex'],ai:'cautious'},
  seal_guardian:{team:'foe',kind:'darkmage',name:'Gardien du Sceau',className:'Gardien du Sceau',portrait:'/assets/characters/pixel/archive/non-demo/seal_guardian.png',hp:90,str:6,mag:20,end:11,dex:10,cha:16,mov:2,weapons:[{name:'Sceau',icon:'✦',type:'mag',min:1,max:3,power:8,crit:0.04,acc:0.94}],skills:['enemy_hex','boss_guard'],ai:'cautious'}
};
const ENEMY_VISUAL_POSITIONS=[[6,0],[7,1],[6,3],[7,2]];
// Large enemies reserve the outer two columns. Escorts stay to the left so
// the boss remains the focal point instead of being visually buried.
const ESCORT_VISUAL_POSITIONS=[[5,0],[5,3],[4,1]];
function unitDefFromVisual(id,index,positions=ENEMY_VISUAL_POSITIONS){
  const base=VISUAL_UNIT_TEMPLATES[id];
  if(!base)return null;
  const [gx,gz]=positions[index%positions.length];
  return {...base,combatPoseUnitId:id,gx,gz,weapons:base.weapons.map(weapon=>({...weapon})),skills:base.skills.slice()};
}

// ============================= STATUS EFFECTS =============================
// Names match the unit cards (statusPresentation.ts) so the floating text and the HUD say the same word (final audit 2026-11-11, A8).
const STATUS={
  burn:   {name:'Brûlure', col:'#ff9a52', dot:u=>Math.ceil(u.maxhp*0.06)+8},
  poison: {name:'Poison',  col:'#9bd45a', dot:u=>Math.ceil(u.maxhp*0.05)+6},
  regen:  {name:'Régénération',  col:'#7ed957', hot:u=>Math.ceil(u.maxhp*0.08)+6},
  slow:   {name:'Ralenti', col:'#7fd0ff', dex:0.65},
  boost:  {name:'Force',  col:'#ffd27a', str:1.4, mag:1.4},
  weak:   {name:'Affaibli',col:'#c9a0ff', str:0.75, mag:0.75},
  barrier:{name:'Barrière',col:'#9fe7ff', end:1.4},
  curse:  {name:'Malédiction',col:'#b06aff', end:0.7},
  staggered:{name:'Brisé', col:'#ff6a4a', end:0.4, skip:true},
  blind:  {name:'Aveuglement', col:'#8aa0b8', acc:-0.4},
  root:   {name:'Entravé', col:'#c98a52', noMove:true},
  silence:{name:'Mutisme', col:'#d08ad0', noSkill:true},
  taunt:  {name:'Provocation',col:'#ff7a3a'}
};
// Innate gifts are class-based, not weapon-based. The combat runtime keys by
// weaponType because each class can only equip one weapon type, making it a
// reliable proxy for the unit's class/innate gift.
const INNATE_GIFTS_BY_WEAPON={
  greatsword:{name:'Garde Brisée',desc:"20% de chance de maudire la cible (END -30%) pendant 2 tours."},
  holy_mace:{name:'Bénédiction Martiale',desc:"20% de chance de se soigner de 8% des PV max à chaque attaque."},
  scythe:{name:'Vol de Vie',desc:"Récupère 10% des dégâts infligés en PV."},
  long_spear:{name:'Percée',desc:"25% de chance de transpercer et frapper un second ennemi aligné."},
  grimoire:{name:'Flux de Mana',desc:"20% de chance de récupérer 2 PA après une attaque de base."},
  crosier:{name:'Main Bienveillante',desc:"Soigne les alliés au lieu de les blesser, inflige des dégâts aux ennemis."},
  rapier:{name:'Lame Hybride',desc:"Attaque physique de près, attaque magique à distance."},
  wand:{name:'Maléfice Aléatoire',desc:"25% de chance d'infliger une altération aléatoire à la cible."},
  longbow:{name:'Tir de Précision',desc:"+5% de précision à portée maximale."},
  shuriken:{name:'Double Frappe',desc:"25% de chance de lancer une seconde attaque gratuite."},
  dagger:{name:'Frappe Sournoise',desc:"Dégâts accrus de 45% en attaquant par derrière."},
  hand_cannon:{name:'Tir de Zone',desc:"25% des dégâts en zone sur les ennemis adjacents."}
};
const ITEMS={
  revive_vial:{name:'Fiole de résurrection',effect:'revive',power:0.5,range:[0,1],radius:0,desc:'Relève un allié K.O. avec 50% de ses PV.'},
  potion:  {name:'Potion',  effect:'heal', flatHeal:55, range:[0,1], radius:0,   desc:'Rend 55 PV à un allié proche.'},
  ether:   {name:'Éther',   effect:'ap',   apRestore:3, range:[0,1], radius:0,   desc:'Rend 3 PA à un allié proche.'},
  antidote:{name:'Antidote',effect:'cure',              range:[0,1], radius:0,   desc:'Dissipe les altérations négatives d’un allié.'},
  bomb:    {name:'Bombe',   effect:'bomb', flatDmg:42,  range:[1,4], radius:1.2, desc:'Explosion de zone : dégâts aux unités touchées.'},
  grenade_incendiaire: {name:'Grenade incendiaire', effect:'grenade', flatDmg:32, status:'burn', statusTurns:2, range:[1,4], radius:0, desc:'Dégâts à une cible et Brûlure pendant 2 tours.'},
  grenade_entravante:  {name:'Grenade entravante',  effect:'grenade', flatDmg:22, status:'root', statusTurns:2, range:[1,4], radius:0, desc:'Dégâts à une cible et Entrave pendant 2 tours.'},
  grenade_aveuglante:  {name:'Grenade aveuglante',  effect:'grenade', flatDmg:20, status:'blind', statusTurns:2, range:[1,4], radius:0, desc:'Faibles dégâts à une cible et Aveuglement pendant 2 tours.'}
};
function isNegative(s){ return !['regen','boost','barrier'].includes(s); }
function hasS(u,s){ return (u.statuses[s]||0)>0; }
function isBreakOpen(u){ return isExhausted(u) && !hasS(u,'staggered'); }

// Persistent status indicators are presentation-only. They read the existing
// status records without changing their values, duration, or application.
const STATUS_BADGE_RENDER_ORDER=COMBAT_RENDER_LAYERS.UNIT_STATUS;
const statusBadgeTextures=new Map();
const statusIndicatorTextures=new Map();
const statusIndicatorTextureState=new Map();
function statusBadgeGlyph(cue){ return ({cracked_diamond:'✦',fatigue_pulse:'~',root_knot:'✤',sealed_rune:'×',dark_rune:'◆',flame:'▲',droplet:'●',crossed_eye:'⊘',fracture:'⌁',spiral:'◎',provocation_mark:'!',leaf_pulse:'✚',upward_mark:'↑',shield:'⬡'})[cue]||'•'; }
function statusBadgeTexture(indicator,reduced,overflow=0){
  const cacheKey=(overflow?'overflow:'+overflow:indicator.key)+':'+(reduced?'reduced':'full');
  if(statusBadgeTextures.has(cacheKey))return statusBadgeTextures.get(cacheKey);
  const size=128,canvas=document.createElement('canvas'); canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  const bg=overflow?'#1e2b42':indicator.backgroundColor, border=overflow?'#cfd8e8':indicator.borderColor, ink=overflow?'#ffffff':indicator.color;
  ctx.clearRect(0,0,size,size); ctx.save(); ctx.translate(size/2,size/2); ctx.rotate(overflow?0:Math.PI/4); ctx.beginPath();
  if(indicator.cue==='cracked_diamond')ctx.rect(-40,-40,80,80); else ctx.arc(0,0,47,0,Math.PI*2);
  ctx.fillStyle=bg; ctx.globalAlpha=reduced ? .94 : .98; ctx.fill(); ctx.lineWidth=6; ctx.strokeStyle=border; ctx.stroke(); ctx.restore();
  ctx.fillStyle=ink; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='bold 31px Georgia, serif'; ctx.fillText(overflow?'+'+overflow:statusBadgeGlyph(indicator.cue),64,45);
  if(!overflow){ ctx.font='bold 21px Arial, sans-serif'; ctx.fillText(statusShortCode(indicator.shortCode),64,82); }
  const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace; texture.needsUpdate=true; statusBadgeTextures.set(cacheKey,texture); return texture;
}
function statusIndicatorTexture(indicator,reduced){
  const asset=getStatusIndicatorAsset(indicator.key),fallback=statusBadgeTexture(indicator,reduced);
  if(!asset||!asset.url)return fallback;
  if(statusIndicatorTextures.has(asset.id))return statusIndicatorTextures.get(asset.id);
  if(!statusIndicatorTextureState.has(asset.id)){
    statusIndicatorTextureState.set(asset.id,'loading');
    new THREE.TextureLoader().load(asset.url,(texture)=>{
      texture.colorSpace=THREE.SRGBColorSpace; texture.needsUpdate=true;
      statusIndicatorTextures.set(asset.id,texture); statusIndicatorTextureState.set(asset.id,'ready');
    },undefined,()=>statusIndicatorTextureState.set(asset.id,'failed'));
  }
  return fallback;
}
function clearStatusBadges(u){
  const group=u&&u.statusIndicatorGroup; if(!group)return;
  while(group.children.length){ const badge=group.children[0]; group.remove(badge); if(badge.material)badge.material.dispose(); }
  group.userData.signature='';
}
function disposeStatusIndicators(u){
  if(!u)return; clearStatusBadges(u);
  if(u.statusIndicatorGroup){ u.statusIndicatorGroup.removeFromParent(); u.statusIndicatorGroup=null; }
}
function statusBadgeAnchorY(u){
  return resolveStatusAnchorY({spriteHeight:u.spriteHeight,scaleY:u.spr.scale.y,spriteY:u.spr.position.y,size:u.size,visibleBounds:u.statusVisibleBounds});
}
function statusCarouselOffsetMs(u){
  const id=String(u.campaignId||u.id||u.name||'unit'); let hash=0;
  for(let index=0;index<id.length;index++)hash=((hash<<5)-hash+id.charCodeAt(index))|0;
  return Math.abs(hash)%641;
}
function ensureStatusCarouselSprite(group){
  let badge=group.userData.carouselSprite;
  if(badge)return badge;
  const material=new THREE.SpriteMaterial({map:null,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false});
  badge=new THREE.Sprite(material); badge.renderOrder=STATUS_BADGE_RENDER_ORDER; badge.name='status-carousel-indicator';
  group.userData.carouselSprite=badge; group.add(badge); return badge;
}
function statusCarouselInputKey(u,exhausted){ let key=(exhausted?'1':'0')+(isInFury(u)?'f':'-')+(REDUCED_GRAPHICS?'r':'n'); for(const status in u.statuses)key+='|'+status+':'+u.statuses[status]; return key; }
function syncStatusIndicators(u,time){
  if(!u||!u.statusIndicatorGroup)return;
  const group=u.statusIndicatorGroup,exhausted=isExhausted(u),inputKey=statusCarouselInputKey(u,exhausted);
  if(group.userData.inputKey!==inputKey){
    group.userData.inputKey=inputKey; group.userData.carouselModel=resolveStatusCarousel(u.statuses,exhausted,isInFury(u)); group.userData.startedAt=time*1000; group.userData.phaseOffset=statusCarouselOffsetMs(u);
  }
  const model=group.userData.carouselModel||resolveStatusCarousel();
  const frame=getResolvedCarouselStatusFrame(model,Math.max(0,time*1000-(group.userData.startedAt||time*1000)),{phaseOffsetMs:group.userData.phaseOffset||0,reducedGraphics:REDUCED_GRAPHICS});
  group.visible=Boolean(u.alive&&u.grp.visible&&frame);
  if(!frame)return;
  const transitioning=frame.transitionProgress>0&&frame.next;
  const display=transitioning&&frame.transitionProgress>=.5?frame.next:frame.current;
  const badge=ensureStatusCarouselSprite(group),texture=statusIndicatorTexture(display,REDUCED_GRAPHICS);
  if(badge.material.map!==texture){ badge.material.map=texture; badge.material.needsUpdate=true; }
  const pulseType=display.pulseProfile,amplitude=REDUCED_GRAPHICS?.012:(pulseType==='urgent'?.052:pulseType==='calm'?.026:pulseType==='positive'?.018:.024);
  const speed=pulseType==='urgent'?6.5:pulseType==='calm'?3.1:4.1;
  const transitionFade=transitioning?1-Math.sin(Math.PI*frame.transitionProgress):1;
  const lift=transitioning&&!REDUCED_GRAPHICS?Math.sin(Math.PI*frame.transitionProgress)*.026:0;
  const active=u===G.active&&!G.over,turnPulse=active&&Number.isFinite(u._statusPulseStartedAt)?Math.max(0,1-(time-u._statusPulseStartedAt)/.9):0;
  const emphasis=getStatusIndicatorEmphasis({active,turnPulse,reducedGraphics:REDUCED_GRAPHICS,unitOpacity:u.mat.opacity});
  const baseScale=.47*(u.size>1?1.14:1)*frame.spriteScale;
  const scale=baseScale*(1+Math.sin(time*speed+(group.userData.phaseOffset||0)*.01)*amplitude)*emphasis.scale;
  badge.material.opacity=Math.max(transitionFade,emphasis.transitionOpacityFloor)*emphasis.opacityMultiplier; badge.position.set(0,statusBadgeAnchorY(u)+lift,.04); badge.scale.set(scale,scale,1);
}
const bossIntentBadgeTextures=new Map();
const bossIntentColors=Object.freeze({ultimateAccent:new THREE.Color(0xff4d36),ultimateDark:new THREE.Color(0x8c160f),chargeAccent:new THREE.Color(0xf2b84b),chargeDark:new THREE.Color(0x9a5b16)});
// The badge names the intent, then the charge-break progress in text (set 1.22.0, B3), readable without colour.
function bossIntentBadgeTexture(label,boss,breakPercent=0){
  const key=(boss?'boss:':'elite:')+label+':'+breakPercent; if(bossIntentBadgeTextures.has(key))return bossIntentBadgeTextures.get(key);
  const canvas=document.createElement('canvas'); canvas.width=256; canvas.height=96; const ctx=canvas.getContext('2d'),ultimate=label==='ULTIME',accent=ultimate?'#ff6b4a':'#f2c86b';
  ctx.clearRect(0,0,256,96); ctx.fillStyle=boss?'rgba(28,8,8,.9)':'rgba(24,12,18,.86)'; ctx.strokeStyle=accent; ctx.lineWidth=boss?6:4; ctx.beginPath(); ctx.roundRect(9,6,238,84,18); ctx.fill(); ctx.stroke();
  ctx.fillStyle=accent; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=(boss?'700 30px ':'700 27px ')+'Cinzel, Georgia, serif'; ctx.fillText(tr(label),128,36);
  ctx.fillStyle='#f4ead1'; ctx.font='600 19px Inter, system-ui, sans-serif'; ctx.fillText(tr('Rupture '+breakPercent+' %'),128,68);
  const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace; texture.needsUpdate=true; bossIntentBadgeTextures.set(key,texture); return texture;
}
function ensureBossIntentBadge(u){
  if(u.bossIntentBadge)return u.bossIntentBadge;
  const material=new THREE.SpriteMaterial({transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false});
  const badge=new THREE.Sprite(material); badge.name='boss-intent-alert'; badge.renderOrder=COMBAT_RENDER_LAYERS.BOSS_ALERT; badge.visible=false; u.grp.add(badge); u.bossIntentBadge=badge; return badge;
}
function clearBossIntentPresentation(u,dispose=false){
  if(!u)return; u.focusOpacityFloor=undefined; u._bossIntentPreview=undefined; const badge=u.bossIntentBadge; if(badge)badge.visible=false;
  if(u._bossIntentVisualActive){ if(u.teamRing){u.teamRing.material.color.setHex(u.team==='player'?0x69d7ff:0xff5f52);u.teamRing.material.opacity=u.alive?COMBAT_PRESENTATION.units.teamRingOpacity:0;} if(u.teamGlow){u.teamGlow.material.color.setHex(u.team==='player'?0x69d7ff:0xff5f52);u.teamGlow.material.opacity=u.alive?(u.team==='player'?.16:.18):0;} if(u.outline&&u.outline.material){u.outline.material.color.setHex(0x03050a);u.outline.material.opacity=u.alive?Math.max(.16,u.mat.opacity*.44):u.outline.material.opacity;} }
  u._bossIntentVisualActive=false;
  if(dispose&&badge){ badge.removeFromParent(); if(badge.material)badge.material.dispose(); u.bossIntentBadge=null; }
}
function syncBossIntentPresentation(u,time){
  const state=resolveBossIntentVisualState({alive:u.alive,boss:u.boss,elite:u.elite,ap:u.ap,cooldown:u._ultCooldown,previewLevel:u._bossIntentPreview},REDUCED_GRAPHICS);
  if(!state){ clearBossIntentPresentation(u); return; }
  const badge=ensureBossIntentBadge(u),pulse=0.5+0.5*Math.sin(time*(state.level==='ultimate'?7.2:4.6)),boss=Boolean(u.boss||(!u.elite&&u._bossIntentPreview));
  u.focusOpacityFloor=state.minOpacity; u.mat.opacity=Math.max(u.mat.opacity,state.minOpacity); const texture=bossIntentBadgeTexture(state.label,boss,Math.floor(chargeBreakPercent(u._chargeBreak?.dealt||0,u.maxhp)/5)*5); if(badge.material.map!==texture){badge.material.map=texture;badge.material.needsUpdate=true;} badge.material.opacity=.86+.14*pulse; badge.visible=true;
  badge.position.set(0,statusBadgeAnchorY(u)+(boss?.62:.52),.08); badge.scale.set(state.badgeScale*2.15,state.badgeScale*.72,1);
  const accent=state.level==='ultimate'?bossIntentColors.ultimateAccent:bossIntentColors.chargeAccent,dark=state.level==='ultimate'?bossIntentColors.ultimateDark:bossIntentColors.chargeDark;
  if(u.teamRing){ u.teamRing.material.color.copy(accent).lerp(dark,pulse*.32); u.teamRing.material.opacity=Math.max(u.teamRing.material.opacity,.82+state.ringPulse*pulse); }
  if(u.teamGlow){ u.teamGlow.material.color.copy(accent); u.teamGlow.material.opacity=Math.max(u.teamGlow.material.opacity,.18+state.ringPulse*pulse); }
  if(!REDUCED_GRAPHICS&&u.outline&&u.outline.material){ u.outline.material.color.copy(dark).lerp(accent,.22+.28*pulse); u.outline.material.opacity=Math.max(u.outline.material.opacity,.44+state.silhouettePulse*pulse); }
  u._bossIntentVisualActive=true;
}
function disposeBossIntentPresentation(u){ clearBossIntentPresentation(u,true); }
function statMul(u,key){ let m=1; for(const s in u.statuses){ const d=STATUS[s]; if(d&&u.statuses[s]>0&&d[key]!=null) m*=d[key]; } return m; }
function effSTR(u){ return u.str*statMul(u,'str'); }
function effMAG(u){ return u.mag*statMul(u,'mag'); }
function effEND(u){ return u.end*statMul(u,'end') + Math.min(u.gardeAP||0, 5) * 3; }
function dmgTakenMul(u){ let m=1; for(const s in u.statuses){ const d=STATUS[s]; if(d&&u.statuses[s]>0&&d.dmgTaken) m*=d.dmgTaken; } return m; }

// ---- blob shadow + selectors ----
let blobTex=null, selRing=null, selRingUnder=null, hoverRing=null, hoverRingUnder=null, faceArrow=null, selBase=null, baseTex=null;
function makeBlobTex(){ const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  const g=x.createRadialGradient(32,36,2,32,36,29);g.addColorStop(0,'rgba(0,0,0,.92)');g.addColorStop(.34,'rgba(0,0,0,.64)');g.addColorStop(.72,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  blobTex=new THREE.CanvasTexture(c); }
function makeBaseTex(){ const s=128,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');
  const g=x.createRadialGradient(64,64,18,64,64,62); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.55,'rgba(255,255,255,0)'); g.addColorStop(.7,'rgba(255,255,255,.42)'); g.addColorStop(.82,'rgba(255,255,255,.2)'); g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g; x.fillRect(0,0,s,s); baseTex=new THREE.CanvasTexture(c); }
function buildSelectors(){
  selBase=new THREE.Mesh(new THREE.PlaneGeometry(2.12,2.12),new THREE.MeshBasicMaterial({map:baseTex,color:0xffefc4,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  selBase.rotation.x=-Math.PI/2; selBase.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SHADOW; selBase.visible=false; scene.add(selBase);
  selRingUnder=new THREE.Mesh(new THREE.RingGeometry(0.42,0.68,72),new THREE.MeshBasicMaterial({color:0x080604,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false}));
  selRingUnder.rotation.x=-Math.PI/2; selRingUnder.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SELECTOR; selRingUnder.visible=false; scene.add(selRingUnder);
  selRing=new THREE.Mesh(new THREE.RingGeometry(0.47,0.64,72),new THREE.MeshBasicMaterial({color:0xffefc4,transparent:true,opacity:COMBAT_PRESENTATION.units.activeRingOpacity,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false}));
  selRing.rotation.x=-Math.PI/2; selRing.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SELECTOR+1; selRing.visible=false; scene.add(selRing);
  hoverRingUnder=new THREE.Mesh(new THREE.RingGeometry(0.45,0.64,64),new THREE.MeshBasicMaterial({color:0x080604,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false}));
  hoverRingUnder.rotation.x=-Math.PI/2; hoverRingUnder.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SELECTOR; hoverRingUnder.visible=false; scene.add(hoverRingUnder);
  hoverRing=new THREE.Mesh(new THREE.RingGeometry(0.49,0.61,64),new THREE.MeshBasicMaterial({color:0xffefc4,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false}));
  hoverRing.rotation.x=-Math.PI/2; hoverRing.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SELECTOR+1; hoverRing.visible=false; scene.add(hoverRing);
  faceArrow=new THREE.Mesh(new THREE.ConeGeometry(0.15,0.32,4),new THREE.MeshBasicMaterial({color:0xffefc4,transparent:true,opacity:.92,depthWrite:false,fog:false,toneMapped:false}));
  faceArrow.rotation.x=Math.PI/2; faceArrow.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SELECTOR+2; faceArrow.visible=false; scene.add(faceArrow);
}
function updateSelectors(){
  const u=G.active;
  if(u&&u.alive&&G.mode!=='ai'&&!G.over&&!G.stage){ const top=u.cell().topY,col=0xffefc4;
    const ux=u.size>1?bossCenterGX(u):u.gx, uz=u.size>1?bossCenterGZ(u):u.gz, ss=u.size>1?u.size:1;
    const k=REDUCED_GRAPHICS?0.5:0.5+0.5*Math.sin(performance.now()*0.0032);
    const rs=(1+0.018*k)*ss;
    if(selRingUnder){ selRingUnder.visible=true; selRingUnder.material.opacity=.58+0.08*k; selRingUnder.scale.set(rs,rs,rs); selRingUnder.position.set(wX(ux),top+0.059,wZ(uz)); }
    selRing.visible=true; selRing.material.color.setHex(col); selRing.material.opacity=COMBAT_PRESENTATION.units.activeRingOpacity*(0.9+0.1*k); selRing.scale.set(rs,rs,rs); selRing.position.set(wX(ux),top+0.063,wZ(uz));
    selBase.visible=true; selBase.material.color.setHex(col); selBase.material.opacity=COMBAT_PRESENTATION.units.activeBaseOpacity*(0.62+0.1*k); const sc=(1+0.02*k)*ss; selBase.scale.set(sc,sc,sc); selBase.position.set(wX(ux),top+0.044,wZ(uz));
    faceArrow.visible=true; faceArrow.material.color.setHex(col); const a=Math.atan2(u.facing.dx,u.facing.dz);
    faceArrow.position.set(wX(ux)+u.facing.dx*0.62*ss,top+0.07,wZ(uz)+u.facing.dz*0.62*ss);
    faceArrow.rotation.z=-a; }
  else { selRing.visible=false; if(selRingUnder)selRingUnder.visible=false; faceArrow.visible=false; if(selBase)selBase.visible=false; }
  const h=G.hoverUnit&&G.hoverUnit.alive&&!G.stage&&!G.over&&G.hoverUnit!==G.active?G.hoverUnit:null;
  if(h&&hoverRing){ const top=h.cell().topY,col=h.team==='player'?0x69d7ff:0xff5f52,hx=h.size>1?bossCenterGX(h):h.gx,hz=h.size>1?bossCenterGZ(h):h.gz,hs=h.size>1?h.size:1; if(hoverRingUnder){ hoverRingUnder.visible=true; hoverRingUnder.material.opacity=.58; hoverRingUnder.scale.set(hs,hs,hs); hoverRingUnder.position.set(wX(hx),top+0.062,wZ(hz)); } hoverRing.visible=true; hoverRing.material.color.setHex(col); hoverRing.material.opacity=h.team==='player'?0.92:0.96; hoverRing.scale.set(hs,hs,hs); hoverRing.position.set(wX(hx),top+0.066,wZ(hz)); }
  else { if(hoverRing)hoverRing.visible=false; if(hoverRingUnder)hoverRingUnder.visible=false; }
}

// ============================= UNIT FACTORY =============================
let UID=0;
function bossCells(u){ const s=u.size||1; const out=[]; for(let dx=0;dx<s;dx++)for(let dz=0;dz<s;dz++){ const c=cellAt(u.gx+dx,u.gz+dz); if(c)out.push(c); } return out; }
function bossCenterGX(u){ return u.gx+(u.size||1)/2-0.5; }
function bossCenterGZ(u){ return u.gz+(u.size||1)/2-0.5; }
function occupyBossCells(u){ for(const c of bossCells(u)){ c.occupant=u; c.walkable=false; } }
function clearBossCells(u){ for(const c of bossCells(u)){ if(c.occupant===u)c.occupant=null; c.walkable=true; } }
function largeUnitSpriteScale(u){
  if(u.authoritativePhysicalScale)return 1;
  if((u.size||1)>1) return u.boss
    ? COMBAT_PRESENTATION.units.twoByTwoBossSpriteScale
    : COMBAT_PRESENTATION.units.twoByTwoEliteSpriteScale;
  return u.team==='foe' ? COMBAT_PRESENTATION.units.foeSpriteScale : COMBAT_PRESENTATION.units.heroSpriteScale;
}
function resetUnitSpriteScale(u){
  const spriteScale=largeUnitSpriteScale(u),outlineScale=spriteScale*1.1;
  const visualFacing=u.visualFacingX||u.facing?.dx||(u.team==='player'?1:-1);
  const sourceFacing=u.spriteFacing||1;
  const scaleX=sourceFacing*(visualFacing<0?-spriteScale:spriteScale);
  u.spr.scale.set(scaleX,spriteScale,1);
  if(u.outline)u.outline.scale.set(scaleX<0?-outlineScale:outlineScale,outlineScale,1);
}
// Set 1.22.0 (OD-2026-11-11-E, final audit B2): the factor of the fight's plateau, 1.00 without one. Transient.
var PLATEAU_FOE_FACTOR=1;
function createUnit(def){
  if(def.team==='foe'&&PLATEAU_FOE_FACTOR!==1){ const baseMax=def.maxhp||def.hp; def={...def,maxhp:scaleFoeValue(baseMax,PLATEAU_FOE_FACTOR),hp:scaleFoeValue(Math.min(def.hp,baseMax),PLATEAU_FOE_FACTOR)}; }
  const strategicVisual=strategicVisualFor(def);
  const s=externalSpriteCache.get(strategicVisual?.src||def.portrait)||externalSpriteCache.get(def.portrait)||SPR[def.kind];
  const pixelEntry=resolvePixelSheet(strategicVisual?.unitId)||resolvePixelSheet(def.portrait);
  const pixelTexture=pixelEntry?pixelSheetTextures.get(pixelEntry.unitId):undefined;
  const pixel=pixelEntry&&pixelTexture?new PixelSpriteRig(pixelEntry,pixelTexture):null;
  const visualPresenceScale=pixel?1:(s.authoritativePhysicalScale&&(def.boss||def.elite||def.size>1)
    ?combatLargeUnitPresenceScale(s.strategicVisual,def.boss?'boss':'elite'):1);
  const grp=new THREE.Group();
  const shadowScale=COMBAT_PRESENTATION.units.shadowScale;
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(1.32*shadowScale,1.32*0.5*shadowScale),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,opacity:COMBAT_PRESENTATION.units.shadowOpacity,fog:false,toneMapped:false}));
  blob.rotation.x=-Math.PI/2; blob.position.y=0.04; blob.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SHADOW; grp.add(blob);
  const ringColor=def.team==='player'?0x69d7ff:0xff5f52;
  const teamGlow=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:baseTex,color:ringColor,transparent:true,opacity:def.team==='player'?0.16:0.18,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,toneMapped:false}));
  teamGlow.rotation.x=-Math.PI/2; teamGlow.position.y=0.046; teamGlow.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SHADOW+1; grp.add(teamGlow);
  const teamRingUnder=new THREE.Mesh(new THREE.RingGeometry(0.38,0.59,72),new THREE.MeshBasicMaterial({color:0x080604,transparent:true,opacity:.54,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false}));
  teamRingUnder.rotation.x=-Math.PI/2; teamRingUnder.position.y=0.052; teamRingUnder.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SHADOW+2; grp.add(teamRingUnder);
  const teamRing=new THREE.Mesh(new THREE.RingGeometry(0.435,0.555,72),new THREE.MeshBasicMaterial({color:ringColor,transparent:true,opacity:COMBAT_PRESENTATION.units.teamRingOpacity,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false}));
  teamRing.rotation.x=-Math.PI/2; teamRing.position.y=0.058; teamRing.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SHADOW+3; grp.add(teamRing);
  const outlineMat=new THREE.MeshBasicMaterial({map:s.tex,color:0x03050a,transparent:true,opacity:0.44,alphaTest:0.05,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  const outline=new THREE.Mesh(new THREE.PlaneGeometry(s.w*visualPresenceScale,s.h*visualPresenceScale),outlineMat);
  outline.position.y=s.baseY??s.h*0.5; outline.scale.set(1.1,1.1,1); outline.renderOrder=COMBAT_RENDER_LAYERS.UNIT_OUTLINE; grp.add(outline);
  // Pixel sheets carry their own ink outline; the soft silhouette halo is for painted sprites only.
  if(pixel)outline.visible=false;
  const mat=pixel?pixel.handle.material:new THREE.MeshBasicMaterial({map:s.tex,transparent:true,alphaTest:0.05,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  const spr=new THREE.Mesh(pixel?pixel.createGeometry():new THREE.PlaneGeometry(s.w*visualPresenceScale,s.h*visualPresenceScale),mat);
  spr.position.y=pixel?pixel.layout.centerY:(s.baseY??s.h*0.5); spr.renderOrder=COMBAT_RENDER_LAYERS.UNIT_SPRITE; grp.add(spr);
  // HD-2D grounding: pixel sprites cast their silhouette on the arena (the frame's alpha drives the shadow).
  if(pixel&&!REDUCED_GRAPHICS){ spr.castShadow=true; spr.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:pixel.texture,alphaTest:0.5}); }
  const statusIndicatorGroup=new THREE.Group(); statusIndicatorGroup.name='status-indicators'; statusIndicatorGroup.renderOrder=STATUS_BADGE_RENDER_ORDER; grp.add(statusIndicatorGroup);
  scene.add(grp);
  const unitMaxAp=Number.isFinite(def.maxap)?def.maxap:Number.isFinite(def.maxAp)?def.maxAp:5;
  const u={
    id:++UID, campaignId:def.campaignId||null, combatPoseUnitId:def.combatPoseUnitId||null, portrait:def.portrait||'', team:def.team, kind:def.kind, name:def.name, className:def.className||'',
    maxhp:def.maxhp||def.hp, hp:Math.min(def.hp,def.maxhp||def.hp), str:def.str, mag:def.mag, end:def.end, dex:def.dex, cha:def.cha,
    mov:def.mov, weapons:def.weapons, skills:def.skills.slice(), skillUpgrades:def.skillUpgrades||{}, ai:def.ai||'aggressive',
    ap:QA_FULL_AP?unitMaxAp:0, maxap:unitMaxAp, gx:def.gx, gz:def.gz, alive:true, statuses:{}, gardeAP:0, _souffle:false, _ultCooldown:BOSS_ULTIMATE_COOLDOWN, _hasStartedTurn:false,
    size:def.size||1, immobile:!!def.immobile, boss:!!def.boss, elite:!!def.elite,
    // Sprites are authored facing right. Foes are mirrored via
    // visualFacingX so they face the player team at combat start.
    spriteFacing:def.spriteFacing??1,
    facing:def.team==='player'?{dx:1,dz:0}:{dx:-1,dz:0},
    visualFacingX:def.team==='player'?1:-1,
    grp, spr, outline, mat, blob, teamGlow, teamRingUnder, teamRing, statusIndicatorGroup, spriteHeight:pixel?pixel.layout.height:s.h*visualPresenceScale, baseY:pixel?pixel.layout.centerY:(s.baseY??s.h*0.5)*visualPresenceScale,
    authoritativePhysicalScale:!!(pixel||s.authoritativePhysicalScale),strategicVisualUnitId:strategicVisual?.unitId||null,strategicVisual:strategicVisual||null,
    visualPresenceScale:pixel?pixelEntry.presenceScale:visualPresenceScale, pixel,
    statusVisibleBounds:pixel?pixelSheetVisibleBounds(pixelEntry):s.strategicVisual?{sourceSizePx:s.strategicVisual.sourceSizePx,alphaBoundsPx:s.strategicVisual.alphaBoundsPx}:null,
    cell(){ return cellAt(this.gx,this.gz); }
  };
  const spriteScale=largeUnitSpriteScale(u);
  u.visualHeight=pixel?pixelEntry.figureHeightPx/PIXEL_PX_PER_UNIT:s.h*visualPresenceScale*spriteScale;
  u.visualWidth=pixel?(pixelEntry.idleBoundsPx.right-pixelEntry.idleBoundsPx.left)/PIXEL_PX_PER_UNIT:s.w*visualPresenceScale*spriteScale;
  if(u.size>1){ blob.scale.set(u.size,u.size,1); teamGlow.scale.set(u.size,u.size,1); teamRing.scale.set(u.size,u.size,1); if(teamRingUnder)teamRingUnder.scale.set(u.size,u.size,1); }
  if(pixel){ outline.position.y=u.baseY; }
  else if(u.authoritativePhysicalScale){ u.baseY=s.baseY*visualPresenceScale; spr.position.y=u.baseY; outline.position.y=u.baseY; }
  else if(u.size>1){ u.baseY=s.h*0.5*spriteScale-s.h*COMBAT_PRESENTATION.units.largeUnitGroundOffset; spr.position.y=u.baseY; outline.position.y=u.baseY; }
  else if(u.team==='player'){ u.baseY=s.h*0.5-s.h*COMBAT_PRESENTATION.units.heroGroundOffset; spr.position.y=u.baseY; outline.position.y=u.baseY; }
  resetUnitSpriteScale(u);
  placeUnit(u,def.gx,def.gz,true);
  G.units.push(u);
  warmSkills(u.skills);
  return u;
}

function campaignDef(payload,index){
  const stats=payload.stats||{};
  const maxhp=stats.maxHealth||100;
  const startHp=Math.max(0,Math.min(maxhp,Math.round(payload.currentHealth!=null?payload.currentHealth:maxhp)));
  const icons={greatsword:'⚔',holy_mace:'✚',scythe:'☠',long_spear:'↟',grimoire:'✦',crosier:'✚',rapier:'⚔',wand:'✦',longbow:'⌁',shuriken:'✦',dagger:'†',hand_cannon:'⌁'};
  return {
    team:'player',kind:payload.kind||'knight',name:payload.name||'Allié',className:payload.className||'',
    hp:startHp,maxhp,str:stats.strength||10,mag:stats.magic||5,end:stats.endurance||10,
    dex:stats.dexterity||10,cha:stats.charisma||10,mov:Math.min(3,stats.moveRange||2),
    id:payload.id,campaignId:payload.id,portrait:payload.portrait||'',
    weapons:(payload.weapons||[]).map(weapon=>({
      name:weapon.name||'Arme',icon:icons[weapon.type]||'⚔',weaponType:weapon.type,type:'phys',
      min:weapon.minRange||1,max:weapon.range||1,power:Math.max(7,Math.round((weapon.damage||14)*0.40)),
      crit:Math.max(0.03,(weapon.critBonus||5)/100),
      acc:Math.max(0.55,Math.min(0.99,0.9+(weapon.accuracyBonus||0)/100)),
      basicAttackStatus:weapon.basicAttackStatus||null,
    })),
    skills:(payload.skills||[]).filter(id=>SKILLS[id]),
    skillUpgrades:payload.skillUpgrades||{},
    gx:index%2,gz:index%CFG.D,
  };
}
function placeUnit(u,gx,gz,instant){
  if(u.size>1){ clearBossCells(u); u.gx=gx; u.gz=gz; occupyBossCells(u); const cgx=bossCenterGX(u),cgz=bossCenterGZ(u); const c=cellAt(gx,gz); if(instant)u.grp.position.set(wX(cgx),c.topY,wZ(cgz)); return; }
  if(u.cell()&&u.cell().occupant===u) u.cell().occupant=null;
  u.gx=gx; u.gz=gz; const c=cellAt(gx,gz); c.occupant=u;
  if(instant){ u.grp.position.set(wX(gx),c.topY,wZ(gz)); }
}
function setFacing(u,tx,tz){ const dx=tx-u.gx, dz=tz-u.gz; if(dx===0&&dz===0)return;
  if(Math.abs(dx)>=Math.abs(dz)) u.facing={dx:Math.sign(dx),dz:0}; else u.facing={dx:0,dz:Math.sign(dz)};
  if(u.facing.dx!==0)u.visualFacingX=u.facing.dx;
  resetUnitSpriteScale(u); }

/** The encounter's enemy formation, on its authored cells. A set 1.19.0 guardian wave fights the same formation again. */
function encounterFoeDefs(){
  if(!ENCOUNTER_ENEMY_VISUAL_IDS.length) return DEFS.filter(d=>d.team!=='player');
  const eliteIds=ENCOUNTER_ENEMY_VISUAL_IDS.filter(id=>VISUAL_UNIT_TEMPLATES[id]?.elite);
  if(!eliteIds.length) return ENCOUNTER_ENEMY_VISUAL_IDS.map((id,index)=>unitDefFromVisual(id,index)).filter(Boolean);
  const eliteDef=VISUAL_UNIT_TEMPLATES[eliteIds[0]];
  return [
    ...(eliteDef?[{...eliteDef,gx:6,gz:1,weapons:eliteDef.weapons.map(w=>({...w})),skills:eliteDef.skills.slice()}]:[]),
    ...ENCOUNTER_ENEMY_VISUAL_IDS.filter(id=>!VISUAL_UNIT_TEMPLATES[id]?.elite)
      .map((id,index)=>unitDefFromVisual(id,index,ESCORT_VISUAL_POSITIONS)).filter(Boolean),
  ];
}
function spawnUnits(){
  if(CHARACTER_SYSTEM_V2_QA){
    const hero=DEFS.find(def=>def.portrait==='/assets/characters/pixel/masters/alistair.png');
    const goblin=VISUAL_UNIT_TEMPLATES.goblin;
    const boss=BOSS_DEFS.find(def=>def.portrait==='/assets/characters/pixel/masters/lion_champion.png');
    if(hero)createUnit({...hero,combatPoseUnitId:'alistair',gx:1,gz:1});
    if(goblin)createUnit({...goblin,combatPoseUnitId:'goblin',gx:4,gz:2,weapons:goblin.weapons.map(weapon=>({...weapon})),skills:goblin.skills.slice()});
    if(boss)createUnit({...boss,combatPoseUnitId:'lion_champion',gx:6,gz:1,size:2,immobile:true,boss:true});
    BOSS_SPAWNED=true;
    return;
  }
  if(!IS_BOSS_COMBAT) for(const def of encounterFoeDefs()) createUnit(def);
  if(IS_BOSS_COMBAT&&!BOSS_SPAWNED){
    for(const def of bossEncounterDefs()){ createUnit(def); if(def.boss)BOSS_SPAWNED=true; }
  }
}
/** A boss fight's opening line-up, escorts first, then the boss (also read by the sprite preload, OD-2026-11-15-A). */
function bossEncounterDefs(){
  // Set 1.20.0: a post-demo boss is chosen by the fights it leads; demo fights keep their own selection unchanged.
  const bossDef=BOSS_DEFS.find(b=>b.combatIds?.includes(COMBAT_ID)&&(b.phase||1)===1)
    ||BOSS_DEFS.find(b=>COMBAT_ID==='lion_chief'&&b.name.includes('Champion'))||BOSS_DEFS[0];
  const defs=ENCOUNTER_ESCORT_VISUAL_IDS.length
    // A boss is the encounter's only major opponent. Ignore any accidental
    // elite escort so a malformed content entry cannot create boss + elite.
    ?ENCOUNTER_ESCORT_VISUAL_IDS.filter(id=>!VISUAL_UNIT_TEMPLATES[id]?.elite)
      .map((id,index)=>unitDefFromVisual(id,index,ESCORT_VISUAL_POSITIONS))
      .filter(Boolean)
    :(BOSS_ESCORTS[COMBAT_ID]||[]).map((escort,index)=>{
      const [gx,gz]=ESCORT_VISUAL_POSITIONS[index%ESCORT_VISUAL_POSITIONS.length];
      return {...escort,gx,gz};
    });
  if(bossDef)defs.push({...bossDef,combatPoseUnitId:ENCOUNTER_BOSS_VISUAL_ID||null,portrait:BOSS_PORTRAITS[ENCOUNTER_BOSS_VISUAL_ID]||BOSS_PORTRAITS[COMBAT_ID]||bossDef.portrait,gx:6,gz:1,size:2,immobile:true,boss:true});
  return defs;
}

// ============================= TURN SYSTEM & PATHFINDING =============================
const gdist=(a,b)=>Math.abs(a.gx-b.gx)+Math.abs(a.gz-b.gz);
const eud=(x1,z1,x2,z2)=>Math.hypot(x1-x2,z1-z2);
function effDEX(u){ return u.dex*statMul(u,'dex'); }
function effCHA(u){ return u.cha*statMul(u,'cha'); }
function aliveUnits(team){ return G.units.filter(u=>u.alive&&(!team||u.team===team)); }
const neighbors=(gx,gz)=>[[gx+1,gz],[gx-1,gz],[gx,gz+1],[gx,gz-1]];
function canStep(from,to,u){ if(!to||!to.walkable)return false; if(to.occupant&&to.occupant!==u&&to.occupant.team!==u.team)return false; return true; }
function computeReach(u){ const dist={}, prev={}; const s=u.gx+','+u.gz; dist[s]=0; const q=[[u.gx,u.gz]];
  while(q.length){ const [cx,cz]=q.shift(); const cc=cellAt(cx,cz); const d=dist[cx+','+cz]; if(d>=u.mov)continue;
    for(const [nx,nz] of neighbors(cx,cz)){ const nc=cellAt(nx,nz); if(!nc)continue; const k=nx+','+nz; if(k in dist)continue; if(!canStep(cc,nc,u))continue; dist[k]=d+1; prev[k]=[cx,cz]; q.push([nx,nz]); } }
  return {dist,prev}; }
function reachableStand(u){ const {dist,prev}=computeReach(u); const list=[]; for(const k in dist){ const [gx,gz]=k.split(',').map(Number); const c=cellAt(gx,gz); if(c&&(!c.occupant||c.occupant===u)) list.push({gx,gz,d:dist[k]}); } return {list,dist,prev}; }
function buildPath(prev,u,gx,gz){ const path=[]; const s=u.gx+','+u.gz; let k=gx+','+gz; let guard=0; while(k!==s&&guard++<200){ const [x,z]=k.split(',').map(Number); path.unshift([x,z]); const p=prev[k]; if(!p)break; k=p[0]+','+p[1]; } return path; }
async function moveAlong(u,path){
  if(!path.length)return;
  G.busy=true; clearHL(); killSpriteMotion(u); const epoch=beginUnitMotion(u),motion=UNIT_MOTION_PRESETS.move_step;
  playPixelAnim(u,'move');
  try{
    for(const [gx,gz] of path){
      if(!isUnitMotionCurrent(u,epoch))return;
      const c=cellAt(gx,gz),from=u.grp.position.clone(),sign=spriteScaleSign(u.spr),scale=largeUnitSpriteScale(u),outlineScale=scale*1.1;
      setFacing(u,gx,gz);
      const nextSign=spriteScaleSign(u.spr),mid={x:(from.x+wX(gx))/2,y:Math.max(from.y,c.topY)+(motion.lift||0.08),z:(from.z+wZ(gz))/2};
      const groundMidY=(from.y+c.topY)/2;
      const stillRotation={from:{z:0},to:{z:0}},stillScale={from:{x:nextSign*scale,y:scale},to:{x:nextSign*scale,y:scale}};
      const launch=[tweenP(u.grp.position,mid,motion.stepHalf,easeOutCubic,{from:{y:from.y},to:{y:groundMidY}}),tweenP(u.spr.rotation,{z:-nextSign*(motion.tilt||0.045)},motion.stepHalf,easeOutCubic,stillRotation),tweenP(u.spr.scale,{x:nextSign*scale*(1+(motion.squash||0.035)*0.35),y:scale*(1-(motion.squash||0.035))},motion.stepHalf,easeOutCubic,stillScale)];
      if(u.outline){ const os=spriteScaleSign(u.outline),stillOutline={from:{x:os*outlineScale,y:outlineScale},to:{x:os*outlineScale,y:outlineScale}}; launch.push(tweenP(u.outline.rotation,{z:-os*(motion.tilt||0.045)},motion.stepHalf,easeOutCubic,stillRotation),tweenP(u.outline.scale,{x:os*outlineScale*(1+(motion.squash||0.035)*0.35),y:outlineScale*(1-(motion.squash||0.035))},motion.stepHalf,easeOutCubic,stillOutline)); }
      await Promise.all(launch); if(!isUnitMotionCurrent(u,epoch))return;
      const land=[tweenP(u.grp.position,{x:wX(gx),y:c.topY,z:wZ(gz)},motion.stepHalf,easeInOut,{from:{y:groundMidY},to:{y:c.topY}}),tweenP(u.spr.rotation,{z:0},motion.stepHalf,easeInOut,stillRotation),tweenP(u.spr.scale,{x:nextSign*scale,y:scale},motion.stepHalf,easeInOut,stillScale)];
      if(u.outline){ const os=spriteScaleSign(u.outline),stillOutline={from:{x:os*outlineScale,y:outlineScale},to:{x:os*outlineScale,y:outlineScale}}; land.push(tweenP(u.outline.rotation,{z:0},motion.stepHalf,easeInOut,stillRotation),tweenP(u.outline.scale,{x:os*outlineScale,y:outlineScale},motion.stepHalf,easeInOut,stillOutline)); }
      await Promise.all(land);
      if(isUnitMotionCurrent(u,epoch))combatCue('step');
      if(sign!==nextSign)u.visualFacingX=u.facing.dx||u.visualFacingX;
    }
    if(!isUnitMotionCurrent(u,epoch))return;
    const last=path[path.length-1]; placeUnit(u,last[0],last[1]);
    const settleHalf=(motion.settle||.06)/2,settleAmount=REDUCED_GRAPHICS?.012:.022,scale=largeUnitSpriteScale(u),sign=spriteScaleSign(u.spr),outlineScale=scale*1.1;
    const stillScale={from:{x:sign*scale,y:scale},to:{x:sign*scale,y:scale}};
    const compress=[tweenP(u.spr.scale,{x:sign*scale*(1+settleAmount*.4),y:scale*(1-settleAmount)},settleHalf,easeOutCubic,stillScale)]; if(u.outline){ const os=spriteScaleSign(u.outline),stillOutline={from:{x:os*outlineScale,y:outlineScale},to:{x:os*outlineScale,y:outlineScale}}; compress.push(tweenP(u.outline.scale,{x:os*outlineScale*(1+settleAmount*.4),y:outlineScale*(1-settleAmount)},settleHalf,easeOutCubic,stillOutline)); } await Promise.all(compress); if(!isUnitMotionCurrent(u,epoch))return;
    const settle=[tweenP(u.spr.scale,{x:sign*scale,y:scale},settleHalf,easeInOut,stillScale)]; if(u.outline){ const os=spriteScaleSign(u.outline),stillOutline={from:{x:os*outlineScale,y:outlineScale},to:{x:os*outlineScale,y:outlineScale}}; settle.push(tweenP(u.outline.scale,{x:os*outlineScale,y:outlineScale},settleHalf,easeInOut,stillOutline)); } await Promise.all(settle);
  } finally {
    if(isUnitMotionCurrent(u,epoch))restoreUnitVisualBaseline(u);
    playPixelAnim(u,'idle');
    G.busy=false;
  }
}

function tickStatusDamage(u){ return (async()=>{
  for(const s in u.statuses){ const d=STATUS[s]; if(!d){ delete u.statuses[s]; continue; }
    if(d.dot){ const dmg=d.dot(u); floatText(u,'-'+dmg,d.col); vfx(s==='burn'?'burn':'poison',u.grp.position.clone().add(new THREE.Vector3(0,1,0))); await applyDamage(u,dmg); if(G.over||!u.alive)return; await wait(0.12); }
    else if(d.hot){ applyHeal(u,d.hot(u)); vfx('heal',u.grp.position.clone().add(new THREE.Vector3(0,1,0))); await wait(0.1); } }
})(); }
function statusSkips(u){ for(const s in u.statuses){ const d=STATUS[s]; if(d&&d.skip&&u.statuses[s]>0)return d; } return null; }
function tickStatusDuration(u){ for(const s in u.statuses){ u.statuses[s]--; if(u.statuses[s]<=0)delete u.statuses[s]; } }

function buildOrder(){ return aliveUnits().sort((a,b)=> (effDEX(b)-effDEX(a)) || (a.team===b.team? a.id-b.id : (a.team==='player'?-1:1))); }
function startRound(){ if(checkEnd())return; G.round++; G.order=buildOrder(); G.turnIdx=-1; logMsg('— Manche '+G.round+' —'); nextTurn(); }
function nextTurn(){ if(G.over||checkEnd())return; G.turnIdx++; if(G.turnIdx>=G.order.length){ startRound(); return; } const u=G.order[G.turnIdx]; if(!u||!u.alive){ nextTurn(); return; } beginTurn(u); }
async function beginTurn(u){ if(G.over)return; u._hasStartedTurn=true; u._chargeBreak=null; G.active=u; G.pinnedUnit=null; hideActionPreview(); G.movedThisTurn=false; G.actedThisTurn=false; G.movedBeforeAct=false; G.skillMovedThisTurn=false; G.basicAttacksThisTurn=0; G.itemsUsedThisTurn=0; G.startGX=u.gx; G.startGZ=u.gz; u._usedUtility=false; u._offensiveActedThisTurn=false; u._furyUsed=false; u._castUltThisTurn=false; u._statusPulseStartedAt=_t;
  const regen=(u.boss||u.elite)?BOSS_ELITE_AP_REGEN:1; u.ap=Math.min(u.maxap,u.ap+regen); u._souffle=false; u.gardeAP=0;
  if(regen>0) setTimeout(()=>{ if(u.alive)floatText(u,'+'+regen+' PA','#7fd0ff'); },120);
  refreshTurnbar(); selectUnit(u); focusCam(u);
  await tickStatusDamage(u); if(G.over)return; if(!u.alive){ nextTurn(); return; }
  const sk=statusSkips(u); if(!hasS(u,'taunt'))u._taunter=null; refreshPanel(u);
  if(sk){ if((u.boss||u.elite)&&u._ultCooldown<BOSS_ULTIMATE_COOLDOWN){u._ultCooldown=BOSS_ULTIMATE_COOLDOWN;clearBossIntentPresentation(u);} floatText(u,sk.name.toUpperCase()+' !',sk.col,true); logMsg(u.name+' est '+sk.name.toLowerCase()+' — tour passé.'); await wait(0.7); tickStatusDuration(u); /* a skipped turn still counts for every status (final audit 2026-11-11, A8) */ refreshPanel(u); if(G.over)return; nextTurn(); return; }
  if(u._ultCooldown>0)u._ultCooldown--;
  if(u.team==='player'){ combatCue('player-turn'); G.mode='menu'; setHint(u.name+' — à vous de jouer'); openActionMenu();
    if(turnReturnFocus){ turnReturnFocus=false;
      if(keyboardInput&&document.hasFocus()&&(document.activeElement===document.body||document.activeElement===renderer.domElement))dom.menu.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    } }
  else { G.mode='ai'; closeMenus(); setHint(u.name+' (ennemi)…'); await wait(0.35); await aiTurn(u); }
}
function endTurn(){ if(G.busy||G.over)return; const u=G.active;
  if(u?.team==='player')combatCue('confirm');
  if(u?.team==='player')turnReturnFocus=keyboardInput&&(dom.menu.contains(document.activeElement)||document.activeElement===renderer.domElement);
  if(u&&u.alive){
    if(u.ap>=1){ u.ap=Math.min(u.maxap,u.ap+1); u._souffle=true; floatText(u,'SOUFFLE +1 PA','#7fd0ff',true); logMsg(u.name+' reprend son souffle (+1 PA).'); }
    else u._souffle=false;
    // Set 1.22.0 (OD-2026-11-11-E, B3b): a boss or elite guards only with the AP above its cycle reserve.
    if(u.boss||u.elite){ const profile=bossTempoOf(u); u.gardeAP=profile?bossGuardAp(u.ap,bossApReserve(u._ultCooldown,profile,{maxap:u.maxap,...BOSS_TEMPO_RULES})):u.ap; }
    else u.gardeAP=u.ap;
    if(u.gardeAP>0){ const bonus=Math.min(u.gardeAP,5)*3; setTimeout(()=>{ if(u.alive)floatText(u,'GARDE +'+bonus+' END','#9fe7ff'); },380); }
    tickStatusDuration(u); refreshPanel(u);
  }
  restoreUnitFocus(); hideActionPreview(); closeMenus(); clearHL(); G._targetPreviewKey=null; G.pending=null; G.mode='idle'; nextTurn(); }
function checkEnd(){ if(G.over)return true; if(aliveUnits('foe').length===0){ if(CAMPAIGN_MODE&&G.wave<COMBAT_WAVES&&aliveUnits('player').length>0){ enterCampaignWave(); return false; } if(CAMPAIGN_MODE&&G.phase<=COMBAT_PHASES.length&&aliveUnits('player').length>0){ enterCampaignPhase(); return false; } winWave(); return true; } if(aliveUnits('player').length===0){ endGame(false); return true; } return false; }

// ============================= COMBAT & AOE =============================
function worldToScreen(v,activeCamera){ const p=v.clone().project(activeCamera||camera); return {x:(p.x*0.5+0.5)*innerWidth,y:(-p.y*0.5+0.5)*innerHeight}; }
function floatText(u,txt,color,big,drop=0){ const el=document.createElement('div'); el.className='float'; el.textContent=txt; el.style.color=color||'#fff'; if(big)el.style.fontSize='26px';
  dom.fx.appendChild(el); const start=performance.now(), dur=1.05;
  const activeCamera=camera;
  const base=u.grp?u.grp.position.clone():new THREE.Vector3(wX(u.gx),0,wZ(u.gz));
  base.y+=Math.min(3.2,(u.visualHeight||2)+0.35)-drop; base.x+=rnd(-0.2,0.2);
  (function a(){ const e=Math.min(1,(performance.now()-start)/(dur*1000)); const wp=base.clone(); wp.y+=e*1.0; const s=worldToScreen(wp,activeCamera); el.style.left=s.x+'px'; el.style.top=s.y+'px'; el.style.opacity=(1-e*e); if(e<1)requestAnimationFrame(a); else el.remove(); })(); }
function flashUnit(u,color){ u.mat.color.set(color); setTimeout(()=>u.alive&&u.mat.color.set('#ffffff'),140); }
async function playUnitHitReaction(u,opts={}){
  if(!u||!u.alive||!u.grp||!u.spr)return;
  const critical=Boolean(opts.critical),isBoss=u.size>1,reduced=REDUCED_GRAPHICS;
  const baseline=motionBaseline(u); killSpriteMotion(u); const epoch=beginUnitMotion(u); u._motionPlaying=true;
  try{
    const flashColor=critical?'#fff3b0':'#ff6a5a';
    playPixelAnim(u,'hurt'); if(u.pixel)u.pixel.flash(critical?0.85:0.55);
    if(u.mat){ u.mat.color.set(flashColor); setTimeout(()=>{if(u.alive&&u.mat)u.mat.color.set('#ffffff');},reduced?90:(critical?180:140)); }
    // a boss signature's choreography throws the one it struck up and back instead of the plain recoil (signatureChoreography.ts)
    const launch=G._choreoLaunch&&G._choreoLaunch.target===u&&opts.source===G._choreoLaunch.source&&!reduced&&G._choreoLaunch.choreo.target.length?G._choreoLaunch:null;
    if(launch){ await playTargetLaunch(u,baseline,launch,()=>isUnitMotionCurrent(u,epoch)); return; }
    const away=opts.source?motionDirection(u,{source:opts.source,reaction:true},true):{x:0,z:0};
    const hitDist=(critical?0.15:(isBoss?0.07:0.12))*(reduced?0.65:1);
    const squashAmt=(critical?0.055:(isBoss?0.025:0.045))*(reduced?0.6:1);
    const shakeMag=(critical?0.08:(isBoss?0.035:0.055))*(reduced?0.5:1);
    const hitOut=reduced?0.05:0.06,hitBack=reduced?0.10:0.12;
    const ss=largeUnitSpriteScale(u),sg=spriteScaleSign(u.spr);
    const os=ss*1.1,og=u.outline?spriteScaleSign(u.outline):1;
    const sqY=ss*(1-squashAmt),sqX=ss*(1+squashAmt*0.45);
    await tweenP(u.grp.position,{x:baseline.group.x+away.x*hitDist,y:baseline.group.y,z:baseline.group.z+away.z*hitDist},hitOut,easeOutCubic); if(!isUnitMotionCurrent(u,epoch))return;
    const x=shakeMag*sg;
    const shake=(async()=>{ await tweenP(u.spr.position,{x},hitBack*0.3,easeOutCubic); if(!isUnitMotionCurrent(u,epoch))return; await tweenP(u.spr.position,{x:-x*0.4},hitBack*0.3,easeInOut); if(!isUnitMotionCurrent(u,epoch))return; await tweenP(u.spr.position,{x:0},hitBack*0.4,easeOutCubic); })();
    const squash=(async()=>{ await tweenP(u.spr.scale,{x:sg*sqX,y:sqY},hitBack*0.35,easeOutCubic); if(!isUnitMotionCurrent(u,epoch))return; await tweenP(u.spr.scale,{x:sg*ss,y:ss},hitBack*0.65,easeInOut); })();
    const recoil=tweenP(u.grp.position,{x:baseline.group.x,y:baseline.group.y,z:baseline.group.z},hitBack,easeInOut);
    if(u.outline){ const osqY=os*(1-squashAmt),osqX=os*(1+squashAmt*0.45); tween(u.outline.scale,{x:og*osqX,y:osqY},hitBack*0.35,easeOutCubic,()=>{ tween(u.outline.scale,{x:og*os,y:os},hitBack*0.65,easeInOut); }); }
    await Promise.all([shake,squash,recoil]);
  } finally { if(isUnitMotionCurrent(u,epoch)){ spriteReturnBaseline(u,baseline); playPixelAnim(u,'idle'); } }
}
const VFX_GEO={spark:new THREE.SphereGeometry(1,6,6),ring:new THREE.RingGeometry(0.1,0.34,28)};
function disposeVFXMesh(m){ if(!m)return; scene.remove(m); if(m.material)m.material.dispose(); if(m.geometry&&m.geometry!==VFX_GEO.spark&&m.geometry!==VFX_GEO.ring)m.geometry.dispose(); }
function shockRing(pos,radius,color){ const m=new THREE.Mesh(VFX_GEO.ring,new THREE.MeshBasicMaterial({color:color||0xfff0b0,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false,fog:false,toneMapped:false})); m.rotation.x=-Math.PI/2; m.position.copy(pos); m.position.y+=0.05; scene.add(m); const sc=Math.max(1,radius)*2.6; tween(m.scale,{x:sc,y:sc},0.45,easeOutCubic); tween(m.material,{opacity:0},0.45,easeOutCubic,()=>disposeVFXMesh(m)); }
function burst(pos,col){ const count=REDUCED_GRAPHICS?6:12; for(let i=0;i<count;i++){ const p=new THREE.Mesh(VFX_GEO.spark,new THREE.MeshBasicMaterial({color:col,transparent:true,fog:false,toneMapped:false})); p.scale.setScalar(0.07); p.position.copy(pos); scene.add(p); const d=new THREE.Vector3(rnd(-1,1),rnd(0.1,1),rnd(-1,1)).multiplyScalar(rnd(0.4,0.9)); tween(p.position,{x:pos.x+d.x,y:pos.y+d.y,z:pos.z+d.z},0.45,easeOutCubic); tween(p.material,{opacity:0},0.45,easeOutCubic,()=>disposeVFXMesh(p)); } }
function screenShake(mag,dur,accent=false){ const scale=REDUCED_GRAPHICS?0.58:1,token=G._actionFeedbackToken||'ambient'; cameraFeedback.request({token,magnitude:mag*scale,duration:dur*(REDUCED_GRAPHICS?0.8:1),frequency:G._actionShakeFrequency||18,accent}); }
let screenFlashEl=null,screenFlashEpoch=0;
function screenFlash(color,a){
  if(!screenFlashEl){ screenFlashEl=document.createElement('div'); screenFlashEl.style.cssText='position:fixed;inset:0;z-index:18;pointer-events:none'; document.body.appendChild(screenFlashEl); }
  const opacity=Math.min(REDUCED_GRAPHICS?.14:.28,a||.4),epoch=++screenFlashEpoch,start=performance.now(); screenFlashEl.style.background=color||'#ffffff'; screenFlashEl.style.opacity=String(opacity);
  (function fade(){ if(epoch!==screenFlashEpoch||!screenFlashEl)return; const progress=Math.min(1,(performance.now()-start)/200); screenFlashEl.style.opacity=String(opacity*(1-progress)); if(progress<1)requestAnimationFrame(fade); else { screenFlashEl.remove(); screenFlashEl=null; } })();
}
function vfx(type,pos){ const C={fire:{c:0xff8a3a,n:18,up:1.3,smoke:1},dark:{c:0xb06aff,n:18,up:1.1,smoke:1},heal:{c:0x7ed957,n:16,up:1.7,smoke:0},arrow:{c:0xffe08a,n:9,up:0.6,smoke:0},hit:{c:0xffe7a6,n:13,up:0.8,smoke:0},burn:{c:0xff5a2a,n:10,up:0.9,smoke:0},poison:{c:0x8bc24a,n:10,up:-0.4,smoke:0},buff:{c:0xffd27a,n:12,up:1.2,smoke:0},debuff:{c:0x8a4fcf,n:12,up:0.4,smoke:0},crit:{c:0xfff3b0,n:16,up:1.0,smoke:0}}[type]||{c:0xffffff,n:10,up:0.7,smoke:0};
  const count=REDUCED_GRAPHICS?Math.max(4,Math.ceil(C.n*0.55)):C.n;
  for(let i=0;i<count;i++){ const p=new THREE.Mesh(VFX_GEO.spark,new THREE.MeshBasicMaterial({color:C.c,transparent:true,fog:false,toneMapped:false})); p.scale.setScalar(rnd(0.05,0.12)); p.position.copy(pos); scene.add(p); const dy=C.up<0?rnd(-0.8,-0.2)*Math.abs(C.up):rnd(0.2,1)*C.up; const d=new THREE.Vector3(rnd(-1,1),dy,rnd(-1,1)).multiplyScalar(rnd(0.5,1.15)); tween(p.position,{x:pos.x+d.x,y:pos.y+d.y,z:pos.z+d.z},rnd(0.3,0.6),easeOutCubic); tween(p.material,{opacity:0},0.52,easeOutCubic,()=>disposeVFXMesh(p)); }
  if(C.smoke){ const smokeCount=REDUCED_GRAPHICS?3:6; for(let i=0;i<smokeCount;i++){ const sm=new THREE.Mesh(VFX_GEO.spark,new THREE.MeshBasicMaterial({color:0x2a2630,transparent:true,opacity:.5,fog:false,toneMapped:false})); sm.scale.setScalar(rnd(0.14,0.24)); sm.position.copy(pos); sm.position.x+=rnd(-0.3,0.3); scene.add(sm); tween(sm.position,{y:pos.y+1.5},0.85,easeOutCubic); tween(sm.material,{opacity:0},0.85,easeOutCubic,()=>disposeVFXMesh(sm)); } } }

// ============================= SPRITE MOTION =============================
// Fixed billboard sprites stay static assets. These small runtime motions give
// attacks weight while preserving the authoritative grid position and rules.
const SPRITE_MOTION_PRESETS=UNIT_MOTION_PRESETS;
function scaledSpriteMotionPreset(base,context={}){
  const timeScale=cl(context.motionDurationScale||1,0.78,1.35),intensity=cl(context.motionIntensity||1,0.75,1.30),out={...base};
  for(const key of ['windup','dash','recoil','cast','jumpUp','jumpDown','hitOut','hitBack'])if(Number.isFinite(out[key]))out[key]*=timeScale;
  for(const key of ['windupDistance','dashDistance','lift','jumpHeight','hitDistance','squash'])if(Number.isFinite(out[key]))out[key]*=intensity;
  return out;
}
function getActionMotionPreset(spec={}){
  const presentation=getSkillPresentation(spec);
  if(presentation)return presentation.motionPreset;
  if(spec.key==='attack'){
    if(spec.type==='mag')return 'magic_cast';
    if((spec.range&&spec.range[1]>1)||spec.type==='ranged')return 'ranged_attack';
    return (spec.charge||0)>=2?'melee_heavy':'melee_light';
  }
  if(spec.type==='move'){
    if(spec.mode==='teleport')return 'teleport';
    if(spec.mode==='leap')return 'move_leap';
    return spec.mode==='dash'?'melee_heavy':'melee_light';
  }
  if(spec.heal||spec.revive)return 'heal_cast';
  if(spec.self&&spec.offensive)return 'self_aoe';
  if(spec.key==='boss_slam'||spec.key==='heavy'||spec.key==='charge'||(spec.type==='phys'&&(spec.power||0)>=15))return 'melee_heavy';
  if(spec.type==='debuff'||spec.key==='curse'||spec.key==='boss_roar'||spec.key==='provoke'||spec.key==='weaken')return 'debuff_cast';
  if(spec.support||spec.apRestore||spec.cure||spec.key==='bless'||spec.key==='regen'||spec.key==='bulwark'||spec.key==='boss_guard')return 'buff_cast';
  if(spec.type==='mag'||spec.key==='fireball'||spec.key==='bolt'||spec.key==='boss_quake'||spec.key==='flame_wave')return 'magic_cast';
  if((spec.range&&spec.range[1]>1)||spec.type==='ranged')return 'ranged_attack';
  return 'melee_light';
}
function motionBaseline(u){
  const cx=u.size>1?bossCenterGX(u):u.gx,cz=u.size>1?bossCenterGZ(u):u.gz,cell=cellAt(u.gx,u.gz),scale=largeUnitSpriteScale(u),sign=u.spriteFacing*(u.visualFacingX<0?-1:1),outlineScale=scale*1.1,outlineSign=sign;
  return createCanonicalUnitMotionBaseline({group:{x:wX(cx),y:cell?cell.topY:u.grp.position.y,z:wZ(cz)},baseY:u.baseY,spriteScaleX:sign*scale,spriteScaleY:scale,...(u.outline?{outlineScaleX:outlineSign*outlineScale,outlineScaleY:outlineScale}:{})});
}
function killSpriteMotion(u){ if(!u)return; castMotionBaselines.delete(u); cancelUnitMotion(u); for(const obj of [u.grp&&u.grp.position,u.spr&&u.spr.position,u.spr&&u.spr.scale,u.spr&&u.spr.rotation,u.outline&&u.outline.position,u.outline&&u.outline.scale,u.outline&&u.outline.rotation,u.mat,u.blob&&u.blob.material,u.teamRing&&u.teamRing.material])if(obj)killTweens(obj); u._motionPlaying=false; }
function spriteReturnBaseline(u,baseline){ if(!u||!baseline)return; killSpriteMotion(u); u.grp.position.copy(baseline.group); u.spr.position.copy(baseline.spritePosition); u.spr.scale.copy(baseline.spriteScale); u.spr.rotation.z=baseline.spriteRotationZ; if(u.outline&&baseline.outlinePosition&&baseline.outlineScale){ u.outline.position.copy(baseline.outlinePosition); u.outline.scale.copy(baseline.outlineScale); u.outline.rotation.z=baseline.outlineRotationZ||0; } u._motionPlaying=false; }
function motionDirection(u,context={},away=false){
  let target=context.target||null,tx,tz;
  if(context.reaction&&context.source)target=context.source;
  if(target&&target.grp){ tx=target.grp.position.x; tz=target.grp.position.z; }
  else if(Number.isFinite(context.cx)&&Number.isFinite(context.cz)){ tx=wX(context.cx); tz=wZ(context.cz); }
  let dx=Number.isFinite(tx)?tx-u.grp.position.x:(u.facing?.dx||u.visualFacingX||1);
  let dz=Number.isFinite(tz)?tz-u.grp.position.z:(u.facing?.dz||0);
  if(away){ dx=-dx; dz=-dz; }
  const len=Math.hypot(dx,dz)||1;
  return {x:dx/len,z:dz/len};
}
function spriteScaleSign(mesh){ return mesh&&mesh.scale.x<0?-1:1; }
/** Pixel-sheet keyframes ride on top of the code motion (windup, dash, recoil). */
function playPixelAnim(u,name,restart=true){ if(u&&u.pixel)u.pixel.play(name,restart); }
function pixelAnimForPreset(presetId){
  if(presetId==='melee_light'||presetId==='melee_heavy'||presetId==='ranged_attack')return 'attack';
  if(presetId==='hit_reaction'||presetId==='knockout')return 'hurt';
  if(presetId==='move_step'||presetId==='move_leap')return 'move';
  return 'cast';
}
async function spriteSquash(u,amount,duration,isCurrent=()=>true){
  if(!amount)return; const spriteScale=largeUnitSpriteScale(u),outlineScale=spriteScale*1.1;
  const spriteSign=spriteScaleSign(u.spr),outlineSign=spriteScaleSign(u.outline);
  const sqY=spriteScale*(1-amount),sqX=spriteScale*(1+amount*0.45);
  const osqY=outlineScale*(1-amount),osqX=outlineScale*(1+amount*0.45);
  const forward=[tweenP(u.spr.scale,{x:spriteSign*sqX,y:sqY},duration,easeOutCubic)];
  if(u.outline)forward.push(tweenP(u.outline.scale,{x:outlineSign*osqX,y:osqY},duration,easeOutCubic));
  await Promise.all(forward); if(!isCurrent())return;
  const back=[tweenP(u.spr.scale,{x:spriteSign*spriteScale,y:spriteScale},duration,easeInOut)];
  if(u.outline)back.push(tweenP(u.outline.scale,{x:outlineSign*outlineScale,y:outlineScale},duration,easeInOut));
  await Promise.all(back);
}
async function spriteWindup(u,baseline,direction,preset){ const d=(preset.windupDistance||0.12)*(u.size>1?1.08:1); await tweenP(u.grp.position,{x:baseline.group.x-direction.x*d,y:baseline.group.y,z:baseline.group.z-direction.z*d},preset.windup||0.1,easeOutCubic); }
async function spriteDash(u,baseline,direction,preset){ const d=(preset.dashDistance||0.34)*(u.size>1?1.08:1); await tweenP(u.grp.position,{x:baseline.group.x+direction.x*d,y:baseline.group.y,z:baseline.group.z+direction.z*d},preset.dash||0.1,easeOutCubic); }
async function spriteRecoil(u,baseline,duration){ await tweenP(u.grp.position,{x:baseline.group.x,y:baseline.group.y,z:baseline.group.z},duration||0.14,easeInOut); }
async function spriteJump(u,baseline,preset,isCurrent=()=>true){ await tweenP(u.grp.position,{x:baseline.group.x,y:baseline.group.y+(preset.jumpHeight||0.3),z:baseline.group.z},preset.jumpUp||0.16,easeOutCubic); if(!isCurrent())return; await tweenP(u.grp.position,{x:baseline.group.x,y:baseline.group.y,z:baseline.group.z},preset.jumpDown||0.16,easeInOut); }
async function spriteCastLift(u,baseline,preset){ await tweenP(u.grp.position,{x:baseline.group.x,y:baseline.group.y+(preset.lift||0.16),z:baseline.group.z},preset.cast||0.2,easeOutCubic); }
async function spriteHitShake(u,magnitude,duration){ const x=(magnitude||0.05)*spriteScaleSign(u.spr); const a=(duration||0.16); await tweenP(u.spr.position,{x:x},a*0.32,easeOutCubic); await tweenP(u.spr.position,{x:-x*0.42},a*0.30,easeInOut); await tweenP(u.spr.position,{x:0},a*0.38,easeOutCubic); }
async function playSpriteMotion(u,presetId,context={}){
  const impact=onceAsync(async()=>{ if(typeof context.onImpact==='function')await context.onImpact(); });
  if(!u||!u.grp||!u.spr){ await impact(); return; }
  const preset=scaledSpriteMotionPreset(SPRITE_MOTION_PRESETS[presetId]||SPRITE_MOTION_PRESETS.melee_light,context),baseline=motionBaseline(u);
  killSpriteMotion(u); const epoch=beginUnitMotion(u); u._motionPlaying=true;
  if(['magic_cast','heal_cast','buff_cast','debuff_cast'].includes(presetId))castMotionBaselines.set(u,{epoch,baseline});
  const direction=motionDirection(u,context,false),current=()=>isUnitMotionCurrent(u,epoch),impactIfCurrent=async()=>{ if(current())await impact(); };
  try{
    if(presetId==='melee_light'||presetId==='melee_heavy'){
      const squash=spriteSquash(u,preset.squash,preset.windup*0.45,current);
      playPixelAnim(u,'windup');
      await spriteWindup(u,baseline,direction,preset); await squash; if(!current())return;
      playPixelAnim(u,'attack');
      await spriteDash(u,baseline,direction,preset); await impactIfCurrent(); if(!current())return;
      await spriteRecoil(u,baseline,preset.recoil);
    } else if(presetId==='ranged_attack'){
      playPixelAnim(u,'attack');
      await spriteWindup(u,baseline,direction,preset); await impactIfCurrent(); if(!current())return;
      await spriteRecoil(u,baseline,preset.recoil);
    } else if(presetId==='magic_cast'||presetId==='heal_cast'||presetId==='buff_cast'||presetId==='debuff_cast'||presetId==='teleport'){
      const squash=spriteSquash(u,preset.squash,(preset.cast||0.16)*0.4,current);
      playPixelAnim(u,'cast');
      await spriteCastLift(u,baseline,preset); await squash; if(!current())return; await impactIfCurrent(); if(!current())return;
      await spriteRecoil(u,baseline,preset.recoil);
    } else if(presetId==='self_aoe'||presetId==='move_leap'){
      const squash=spriteSquash(u,preset.squash,(preset.jumpUp||0.16)*0.4,current);
      playPixelAnim(u,presetId==='move_leap'?'move':'cast');
      await spriteJump(u,baseline,preset,current); await squash; if(!current())return; await impactIfCurrent();
    } else if(presetId==='hit_reaction'||presetId==='knockout'){
      playPixelAnim(u,'hurt'); if(u.pixel)u.pixel.flash(0.7);
      const away=motionDirection(u,{...context,reaction:true},true),d=(preset.hitDistance||0.11)*(u.size>1?1.08:1);
      const shake=spriteHitShake(u,d*0.55,(preset.hitOut||0.06)+(preset.hitBack||0.12)),squash=spriteSquash(u,preset.squash,(preset.hitOut||0.06)*0.55);
      await tweenP(u.grp.position,{x:baseline.group.x+away.x*d,y:baseline.group.y,z:baseline.group.z+away.z*d},preset.hitOut||0.06,easeOutCubic);
      await Promise.all([shake,squash]); if(!current())return; await spriteRecoil(u,baseline,preset.hitBack||0.12); await impactIfCurrent();
    } else await impactIfCurrent();
  } finally { if(current()){ spriteReturnBaseline(u,baseline); playPixelAnim(u,'idle'); } }
}

// The choreography of a boss signature (src/combat/signatureChoreography.ts, pilot of 2026-12-13): presentation only. The striker's sprite follows the
// authored path along the line to the one struck, the action's own impact fires when it reaches the blow, and both sprites are returned to their
// baseline at the end; where the arena believes the units stand never changes. The reduced motion setting never plays it.
async function playChoreography(u,target,choreo,context={}){
  const impact=onceAsync(async()=>{ if(typeof context.onImpact==='function')await context.onImpact(); });
  if(!u||!u.grp||!u.spr||!target||!target.grp){ await impact(); return; }
  const baseline=motionBaseline(u); killSpriteMotion(u); const epoch=beginUnitMotion(u); u._motionPlaying=true;
  const current=()=>isUnitMotionCurrent(u,epoch);
  const dx=target.grp.position.x-baseline.group.x,dz=target.grp.position.z-baseline.group.z,dist=Math.hypot(dx,dz)||1,dir={x:dx/dist,z:dz/dist},lead=Math.max(0.4,context.lead||0.9);
  const at=step=>({x:baseline.group.x+dir.x*step.along,y:baseline.group.y+step.y,z:baseline.group.z+dir.z*step.along});
  G._choreoLaunch={source:u,target,dir,choreo};
  for(const c of choreo.cues)void wait(Math.max(0,lead+c.t)).then(()=>{ if(!current())return; const who=c.on==='striker'?u:target; if(c.do==='glint')vfx('hit',who.grp.position.clone().add(new THREE.Vector3(0,1.1,0))); else screenShake(0.34,0.22); });
  let impactDone=null,facingAway=false;
  try{
    for(const step of strikerPath(choreo,dist,lead)){
      if(step.pose)playPixelAnim(u,step.pose);
      // a turn is the sprite narrowing to nothing and widening the other way, never an instant mirror
      if(step.flip!==undefined&&step.flip!==facingAway){ facingAway=step.flip; const sign=facingAway?-1:1; tween(u.spr.scale,{x:sign*baseline.spriteScale.x},0.16,easeInOut); if(u.outline&&baseline.outlineScale)tween(u.outline.scale,{x:sign*baseline.outlineScale.x},0.16,easeInOut); }
      await tweenP(u.grp.position,at(step),step.duration,easeOf(step.ease)); if(!current())return;
      if(step.impact)impactDone=impact();
    }
    if(impactDone)await impactDone;
  } finally { G._choreoLaunch=null; if(current()){ spriteReturnBaseline(u,baseline); playPixelAnim(u,'idle'); } }
}
async function playTargetLaunch(u,baseline,launch,current){
  const {dir,choreo}=launch,lean=-(dir.x<0?-1:1); let before=0;
  for(const key of choreo.target){
    if(!current())return;
    const duration=key.t-before,easing=easeOf(key.ease); before=key.t;
    const rz=baseline.spriteRotationZ+lean*(key.tilt||0);
    if(u.outline)tween(u.outline.rotation,{z:(baseline.outlineRotationZ||0)+lean*(key.tilt||0)},duration,easing);
    await Promise.all([tweenP(u.grp.position,{x:baseline.group.x+dir.x*key.off,y:baseline.group.y+key.y,z:baseline.group.z+dir.z*key.off},duration,easing),tweenP(u.spr.rotation,{z:rz},duration,easing)]);
  }
}

function orientMult(att,tgt){ const ax=(att.size>1?bossCenterGX(att):att.gx)-tgt.gx, az=(att.size>1?bossCenterGZ(att):att.gz)-tgt.gz; const len=Math.hypot(ax,az)||1; const d=tgt.facing.dx*(ax/len)+tgt.facing.dz*(az/len); if(d>0.55)return{m:1.0,lab:'face'}; if(d<-0.55)return{m:1.3,lab:'DOS'}; return{m:1.15,lab:'flanc'}; }
function computeDamage(att,tgt,spec){ const K=12; let isMag=spec.type==='mag';
  if(spec.weaponType==='rapier'){ const dist=Math.abs((att.size>1?bossCenterGX(att):att.gx)-tgt.gx)+Math.abs((att.size>1?bossCenterGZ(att):att.gz)-tgt.gz); isMag=dist>=2; }
  const atkStat=isMag?effMAG(att):effSTR(att); let def=Math.max(1,effEND(tgt)+Math.floor((isMag?effMAG(tgt):effSTR(tgt))/4)); if(spec.elanPierce) def=Math.max(1,def*(1-spec.elanPierce)); if(spec.penetration) def=Math.max(1,def*(1-spec.penetration)); const o=orientMult(att,tgt); let om=o.m; if(spec.weaponType==='dagger'&&o.lab==='DOS')om=1.45; let d=Math.sqrt(spec.power*K*atkStat/def)*2*om*dmgTakenMul(tgt)*tacticalRnd(0.92,1.08); if(spec.elanMul) d*=spec.elanMul; if(att.team==='foe') d*=PLATEAU_FOE_FACTOR; return {dmg:Math.max(1,Math.round(d)),lab:o.lab}; }
const FX_COL={phys:0xff7a4a,mag:0xb06aff,heal:0x7ed957,buff:0xffd27a,debuff:0xb06aff,move:0x5ad1ff};
function fxColor(spec){ return FX_COL[spec.heal?'heal':(spec.revive?'heal':spec.type)]||0xfff0b0; }
function castTelegraph(u,spec,skipBurst){ const c=u.cell(); if(!c)return; const col=fxColor(spec);
  const ux=u.size>1?bossCenterGX(u):u.gx, uz=u.size>1?bossCenterGZ(u):u.gz;
  const m=new THREE.Mesh(new THREE.RingGeometry(0.30,0.46,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
  m.rotation.x=-Math.PI/2; m.position.set(wX(ux),c.topY+0.06,wZ(uz)); m.scale.set(0.55,0.55,0.55); scene.add(m);
  tween(m.scale,{x:1.7,y:1.7,z:1.7},0.5,easeOutCubic);
  tween(m.material,{opacity:.9},0.12,easeOutCubic,()=>tween(m.material,{opacity:0},0.36,easeOutCubic,()=>{ scene.remove(m); m.geometry.dispose(); m.material.dispose(); }));
  if(!skipBurst) burst(new THREE.Vector3(wX(ux),c.topY+0.5,wZ(uz)),col); }
function critChance(att,tgt,spec){ const base=(spec&&spec.crit!=null)?spec.crit*100:5; const backBonus=spec&&spec.backCritBonus&&orientMult(att,tgt).lab==='DOS'?spec.backCritBonus*100:0; const dexBonus=Math.max(0,(effDEX(att)-effDEX(tgt))/2); const exhaustBonus=isBreakOpen(tgt)?20:0; return cl(base+backBonus+dexBonus+exhaustBonus,1,90)/100; }
function rollHit(att,tgt,spec){ if(spec.support||spec.heal||spec.revive)return true; let acc=(spec.acc!=null?spec.acc:0.9)*100+Math.floor(effDEX(att)/2)-Math.floor(effDEX(tgt)/3); if(hasS(att,'blind'))acc-=30; if(spec.weaponType==='longbow'){ const dist=Math.abs((att.size>1?bossCenterGX(att):att.gx)-tgt.gx)+Math.abs((att.size>1?bossCenterGZ(att):att.gz)-tgt.gz); if(dist>=spec.range[1])acc+=5; } return tacticalRnd()*100<cl(acc,5,95); }

// A zone blow lands as a volley: the next target is struck a beat after the last, not after its whole reaction. A knock-out keeps its own beat.
const ZONE_HIT_BEAT=0.08;
// Set 1.22.0 (OD-2026-11-11-E, final audit B3): while a boss or elite shows CHARGE or ULTIME, and until its next turn
// begins, the company's damage adds up; at 15 % of its maximum HP the charge breaks: no ultimate, full cooldown, badge
// cleared, said in the log. At most once per window; transient, never saved.
function chargeWindowOpen(u){ return Boolean((u.boss||u.elite)&&resolveBossIntentVisualState({alive:u.alive,boss:u.boss,elite:u.elite,ap:u.ap,cooldown:u._ultCooldown})); }
function trackChargeBreak(u,amount,src){
  if(!u.alive||!src||src.team!=='player'||amount<=0||!chargeWindowOpen(u))return;
  if(!u._chargeBreak)u._chargeBreak={dealt:0,broken:false};
  const progress=u._chargeBreak; if(progress.broken)return;
  progress.dealt+=amount;
  if(progress.dealt<chargeBreakThreshold(u.maxhp))return;
  progress.broken=true; u._ultCooldown=BOSS_ULTIMATE_COOLDOWN; clearBossIntentPresentation(u);
  floatText(u,'CHARGE BRISÉE','#ffd27a',true); logMsg(u.name+' : charge brisée, son ultime est annulé.'); refreshPanel(u);
}
async function applyDamage(u,dmg,src,opts={}){
  stageRevealUnit(u);
  const hpBefore=u.hp; u.hp=Math.max(0,u.hp-dmg); syncFuryAnnouncement(u);
  trackChargeBreak(u,hpBefore-u.hp,src);
  if(u.hp<hpBefore)combatCue(opts.critical?'critical':opts.magic?'magic-impact':'physical-impact','impact',u.id);
  const willKnockOut=u.hp<=0&&u.alive;
  if(willKnockOut)playFeedbackVfx('kill_spark',src,u);
  if(willKnockOut){ flashUnit(u,'#ff6a5a'); await knockOut(u,src); }
  else if(opts.beat){ playUnitHitReaction(u,{source:src,critical:opts.critical}); await wait(opts.beat); }
  else { await playUnitHitReaction(u,{source:src,critical:opts.critical}); }
  screenShake(willKnockOut?0.26:0.16,willKnockOut?0.2:0.16,willKnockOut);
  refreshPanel(u);
  if(willKnockOut){
    if(src&&src.alive){ creditKnockOutAp(src); floatText(src,'+1 PA','#7fd0ff',true); refreshPanel(src); }
    checkEnd();
  }
}
// Fury (set 1.21.0, OD-2026-11-11-B): the log states each entry of a boss or elite into Fury (below half its HP).
function syncFuryAnnouncement(u){ const fury=isInFury(u); if(fury&&!u._furyAnnounced)logMsg(u.name+' entre en Furie !'); u._furyAnnounced=fury; }
// +1 PA per knock-out. During its own action the striker is credited after the action's cost is paid, so a kill never
// loses its AP to the cap (5/5 PA, 3 PA skill that kills: 3 PA left, not 2), and the kill's reset of the attack and
// item surcharges survives the action's own count.
function creditKnockOutAp(src){
  const pending=G.actionSettlement;
  if(pending&&pending.unit===src){ pending.knockOuts++; return; }
  src.ap=Math.min(src.maxap,src.ap+1);
  if(src===G.active){ G.basicAttacksThisTurn=0; G.itemsUsedThisTurn=0; }
}
// AP an action gives the acting unit itself is credited after its cost too, like a knock-out (final audit
// 2026-11-11, A8: a grimoire's +2 PA at 5/5 PA was lost to the cap). Returns whether the unit gains anything.
function grantAp(t,amount){
  const pending=G.actionSettlement;
  if(pending&&pending.unit===t){ pending.bonusAp=(pending.bonusAp||0)+amount; return amount>0; }
  const before=t.ap; t.ap=Math.min(t.maxap,t.ap+amount); return t.ap>before;
}
function payActionCost(u,spec){
  const pending=G.actionSettlement&&G.actionSettlement.unit===u?G.actionSettlement:null,knockOuts=pending?pending.knockOuts:0;
  u.ap=settleActionAp({ap:u.ap,maxap:u.maxap,cost:spec.ap>0?spec.ap:0,knockOuts,bonusAp:pending?pending.bonusAp||0:0});
  if(pending)G.actionSettlement=null;
  return knockOuts;
}
function settleUnpaidKnockOuts(u){
  const pending=G.actionSettlement; G.actionSettlement=null;
  if(!pending||pending.unit!==u||(!pending.knockOuts&&!pending.bonusAp))return;
  u.ap=settleActionAp({ap:u.ap,maxap:u.maxap,cost:0,knockOuts:pending.knockOuts,bonusAp:pending.bonusAp||0});
  if(pending.knockOuts&&u===G.active){ G.basicAttacksThisTurn=0; G.itemsUsedThisTurn=0; }
  refreshPanel(u);
}
function applyHeal(u,amt){ if(!u.alive)return; stageRevealUnit(u); const hpBefore=u.hp; u.hp=Math.min(u.maxhp,u.hp+amt); syncFuryAnnouncement(u); if(u.hp>hpBefore)combatCue('recover','heal',u.id); floatText(u,'+'+amt,'#7ed957'); flashUnit(u,'#bfffc0'); refreshPanel(u); }
function applyStatus(t,st,turns){ const d=STATUS[st]; if(!d)return; stageRevealUnit(t); const requestedTurns=turns||2; const effectiveTurns=requestedTurns<=1&&!d.skip?2:requestedTurns; const before=t.statuses[st]||0; t.statuses[st]=Math.max(before,effectiveTurns); if(t.statuses[st]>before)combatCue(isNegative(st)?'status-negative':'support','status-'+st,t.id); if(!G.stage)floatText(t,(d.name||st).toUpperCase(),d.col||'#fff',false,0.5); refreshPanel(t); }
async function knockOut(u,src){
  const baseline=motionBaseline(u),away=src?motionDirection(u,{source:src,reaction:true},true):{x:0,z:0},state=getUnitVisualState(u.team,false,true),sign=spriteScaleSign(u.spr),scale=largeUnitSpriteScale(u),outlineScale=scale*1.1;
  killSpriteMotion(u); const epoch=beginUnitMotion(u); u.alive=false; u.downed=true; combatCue('knockout','ko',u.id); clearBossIntentPresentation(u);
  playPixelAnim(u,'ko'); if(u.pixel)u.pixel.flash(1);
  if(u.size>1)clearBossCells(u); else { const c=u.cell(); if(c&&c.occupant===u)c.occupant=null; }
  if(!G.stage)floatText(u,'K.O.','#ff5a4a',true); logMsg(u.name+' est K.O. !'); screenShake(0.5,0.4,true); screenFlash('#ff5a4a',0.22); refreshTurnbar();
  try{
    await tweenP(u.grp.position,{x:baseline.group.x+away.x*(u.size>1?.08:.16),y:baseline.group.y,z:baseline.group.z+away.z*(u.size>1?.08:.16)},.1,easeOutCubic);
    if(!isUnitMotionCurrent(u,epoch))return;
    const collapse=[tweenP(u.grp.position,{x:baseline.group.x,y:baseline.group.y,z:baseline.group.z},.32,easeInOut),tweenP(u.spr.scale,{x:sign*scale*1.04,y:.32},.32,easeOutCubic),tweenP(u.spr.rotation,{z:(u.facing.dx<0?-1:1)*1.15},.32,easeOutCubic),tweenP(u.mat,{opacity:state.bodyOpacity},.32,easeOutCubic),tweenP(u.blob.material,{opacity:state.shadowOpacity},.32,easeOutCubic)];
    if(u.outline)collapse.push(tweenP(u.outline.scale,{x:sign*outlineScale*1.04,y:.35},.32,easeOutCubic),tweenP(u.outline.rotation,{z:(u.facing.dx<0?-1:1)*1.15},.32,easeOutCubic));
    if(u.teamRing)collapse.push(tweenP(u.teamRing.material,{opacity:0},.24,easeOutCubic)); if(u.teamRingUnder)collapse.push(tweenP(u.teamRingUnder.material,{opacity:0},.24,easeOutCubic)); if(u.teamGlow)collapse.push(tweenP(u.teamGlow.material,{opacity:0},.24,easeOutCubic));
    await Promise.all(collapse);
  } finally { if(isUnitMotionCurrent(u,epoch)){ u.grp.position.copy(baseline.group); u.grp.visible=state.visible; u._motionPlaying=false; if(u.team==='player'&&u.mat&&u.mat.color)u.mat.color.set('#ff5a4a'); } }
}
async function reviveUnit(u,hp){
  const wasDown=!u.alive&&u.downed; killSpriteMotion(u); u.alive=true; u.downed=false; u.hp=hp; if(wasDown&&hp>0)combatCue('recover','revive',u.id); u.statuses={}; u.grp.visible=true;
  if(u.size>1)occupyBossCells(u); else { const c=u.cell(); if(c&&c.occupant&&c.occupant!==u){ const f=freeNear(u.gx,u.gz); if(f){ u.gx=f.gx; u.gz=f.gz; } } const nc=cellAt(u.gx,u.gz); if(nc&&!nc.occupant)nc.occupant=u; }
  const baseline=motionBaseline(u),epoch=beginUnitMotion(u),scale=largeUnitSpriteScale(u),sign=u.spriteFacing*(u.visualFacingX<0?-1:1),outlineScale=scale*1.1; u._motionPlaying=true;
  u.grp.position.copy(baseline.group); u.spr.position.copy(baseline.spritePosition); u.spr.scale.set(sign*scale*1.04,.32,1); u.spr.rotation.z=(u.facing.dx<0?-1:1)*1.15; u.mat.opacity=.34; u.mat.color.set('#bfffc0'); u.blob.material.opacity=.12;
  if(u.outline){ u.outline.position.copy(baseline.outlinePosition); u.outline.scale.set(sign*outlineScale*1.04,.35,1); u.outline.rotation.z=u.spr.rotation.z; }
  if(u.teamRing)u.teamRing.material.opacity=0; if(u.teamRingUnder)u.teamRingUnder.material.opacity=0; if(u.teamGlow)u.teamGlow.material.opacity=0;
  floatText(u,'+'+hp,'#7ed957',true); logMsg(u.name+' est relevé !'); refreshTurnbar();
  try{
    const rise=[tweenP(u.grp.position,{y:baseline.group.y+(REDUCED_GRAPHICS?.12:.22)},.16,easeOutCubic),tweenP(u.spr.scale,{x:sign*scale,y:scale},.2,easeOutCubic),tweenP(u.spr.rotation,{z:0},.2,easeInOut),tweenP(u.mat,{opacity:1},.2,easeOutCubic),tweenP(u.blob.material,{opacity:COMBAT_PRESENTATION.units.shadowOpacity},.2,easeOutCubic)];
    if(u.outline)rise.push(tweenP(u.outline.scale,{x:sign*outlineScale,y:outlineScale},.2,easeOutCubic),tweenP(u.outline.rotation,{z:0},.2,easeInOut)); if(u.teamRing)rise.push(tweenP(u.teamRing.material,{opacity:COMBAT_PRESENTATION.units.teamRingOpacity},.2,easeOutCubic)); if(u.teamRingUnder)rise.push(tweenP(u.teamRingUnder.material,{opacity:.54},.2,easeOutCubic)); if(u.teamGlow)rise.push(tweenP(u.teamGlow.material,{opacity:u.team==='player'?.16:.18},.2,easeOutCubic));
    await Promise.all(rise); if(!isUnitMotionCurrent(u,epoch))return; await tweenP(u.grp.position,{y:baseline.group.y},REDUCED_GRAPHICS?.05:.08,easeInOut);
  } finally { if(isUnitMotionCurrent(u,epoch))restoreUnitVisualBaseline(u); }
}

function skillUpgradeLevel(u,skillId){ return Math.max(0,Math.min(2,Math.floor((u.skillUpgrades&&u.skillUpgrades[skillId])||0))); }
function applySkillUpgrade(u,skillId,spec){
  const level=skillUpgradeLevel(u,skillId); if(!level)return spec;
  const out={...spec,range:spec.range?[...spec.range]:spec.range,effects:spec.effects?.map(effect=>({...effect})),upgradeLevel:level};
  const def=SKILLS[skillId];
  // New per-skill upgrade system: apply upgradeLevel1, then upgradeLevel2
  if(def&&def.upgradeLevel1){
    const ups=[def.upgradeLevel1,def.upgradeLevel2].filter(Boolean).slice(0,level);
    for(const up of ups){
      if(up.powerBonus&&(out.power||0)>0) out.power+=up.powerBonus;
      if(up.powerBonus&&out.effects)for(const effect of out.effects)if(effect.kind==='damage'&&typeof effect.power==='number')effect.power+=up.powerBonus;
      if(up.statusTurnsBonus&&out.statusTurns!=null) out.statusTurns+=up.statusTurnsBonus;
      if(up.statusTurnsBonus&&out.effects)for(const effect of out.effects)if(effect.statusTurns!=null)effect.statusTurns+=up.statusTurnsBonus;
      if(up.radiusBonus&&out.radius!=null) out.radius+=up.radiusBonus;
      if(up.rangeBonus&&out.range) out.range=[out.range[0],out.range[1]+up.rangeBonus];
      if(up.accuracyBonus&&out.acc) out.acc=Math.min(0.99,out.acc+up.accuracyBonus);
      if(up.penetrationBonus) out.penetration=(out.penetration||0)+up.penetrationBonus;
      if(up.healMultiplier&&(out.heal||out.revive)) out.power*=1+up.healMultiplier;
      if(up.healMultiplier&&out.healPercent) out.healPercent+=up.healMultiplier;
      if(up.healMultiplier&&out.effects)for(const effect of out.effects)if(effect.kind==='heal'){if(typeof effect.power==='number')effect.power*=1+up.healMultiplier;if(typeof effect.healPercent==='number')effect.healPercent+=up.healMultiplier;}
      if(up.revivePercent!=null&&out.revive) out.power=up.revivePercent;
      if(up.critBonus) out.crit=(out.crit||0)+up.critBonus;
      if(up.backCritBonus) out.backCritBonus=(out.backCritBonus||0)+up.backCritBonus;
      if(up.hpCostReduction&&out.hpCostPercent) out.hpCostPercent=Math.max(0,out.hpCostPercent-up.hpCostReduction);
      if(up.hpCostReduction&&out.effects)for(const effect of out.effects)if(effect.kind==='hp_cost'&&effect.hpCostPercent)effect.hpCostPercent=Math.max(0,effect.hpCostPercent-up.hpCostReduction);
      if(up.lifestealBonus&&out.lifestealPercent) out.lifestealPercent+=up.lifestealBonus;
      if(up.lifestealBonus&&out.effects)for(const effect of out.effects)if(effect.kind==='lifesteal'&&effect.lifestealPercent)effect.lifestealPercent+=up.lifestealBonus;
      if(up.additionalStatus){ out.additionalStatus=up.additionalStatus; out.additionalStatusTurns=up.additionalStatusTurns||1; out.additionalStatusTarget=up.additionalStatusTarget||'enemies'; }
      if(up.selfHealPercent) out.selfHealPercent=up.selfHealPercent;
      if(up.minRangeReduction&&out.range) out.range=[Math.max(0,out.range[0]-up.minRangeReduction),out.range[1]];
      if(up.stealBuffs) out.stealBuffs=true;
      if(up.dispelAllies) out.dispelAllies=true;
      if(up.flatHealBonus&&out.effects)for(const effect of out.effects)if(effect.kind==='heal'&&effect.flatHeal!=null)effect.flatHeal+=up.flatHealBonus;
    }
    return out;
  }
  // Legacy generic upgrade fallback for old skills without per-skill upgrades
  if(out.heal) out.power*=level===1?1.1:1.2;
  else if(out.revive) out.power=level===1?0.6:0.7;
  else if((out.power||0)>0) out.power+=level===1?2:4;
  if(out.statusTurns) out.statusTurns+=1;
  if(level>=2&&out.radius&&out.radius>0) out.radius+=0.25;
  if(out.dest&&out.range) out.range=[out.range[0],out.range[1]+level];
  return out;
}
function getSpec(u,which,wi,charge){ if(which==='attack'){ const w=(u.weapons&&u.weapons[wi||0])||(u.weapons&&u.weapons[0])||{name:'Attaque',type:'phys',min:1,max:1,power:8,crit:0.05,acc:0.9};
    const lvl=Math.max(0,Math.min(2,charge||0));
    const apCost=(lvl+1)+G.basicAttacksThisTurn;
    const elanMul=[1.0,1.4,1.6][lvl];
    const elanPierce=[0,0,0.5][lvl];
    const acc=lvl>=2?Math.min(0.99,w.acc+0.10):w.acc;
    const labels=['Attaque','Attaque+','Attaque++'];
    const isLongSpearBasic=w.weaponType==='long_spear';
    return {key:'attack',wi:(wi||0),charge:lvl,name:labels[lvl],icon:w.icon,weaponType:w.weaponType,ap:apCost,type:w.type,power:w.power,range:isLongSpearBasic?[1,1]:[w.min,w.max],radius:0,offensive:true,self:false,acc,crit:w.crit,elanMul,elanPierce,basicAttackStatus:w.basicAttackStatus||null,extendedMelee:isLongSpearBasic}; }
  const s=SKILLS[which]; return applySkillUpgrade(u,which,{key:which,name:s.name,icon:s.icon,ap:s.ap,type:s.type,power:s.power||0,healPercent:s.healPercent,range:s.self?[0,0]:s.range,radius:s.radius,shape:s.shape,mode:s.mode,dest:!!s.dest,targetMode:s.targetMode,movePhase:s.movePhase,impact:s.impact,status:s.status,statusTurns:s.statusTurns,acc:s.acc,support:!!s.support,offensive:!!s.offensive,self:!!s.self,heal:s.type==='heal',revive:s.type==='revive',penetration:s.penetration,crit:s.crit,effects:s.effects,flatHeal:s.flatHeal,flatDmg:s.flatDmg,apRestore:s.apRestore,cure:s.cure,allowSelfDamage:s.allowSelfDamage,hpCostPercent:s.hpCostPercent,lifestealPercent:s.lifestealPercent,damageMultiplier:s.damageMultiplier,bonusVsSize:s.bonusVsSize,bonusVsAfflicted:s.bonusVsAfflicted}); }
function unitAtTargetCell(u,spec,gx,gz){
  if(spec.revive)return G.units.find(x=>!x.alive&&x.downed&&x.team===u.team&&x.gx===gx&&x.gz===gz)||null;
  const target=cellAt(gx,gz)?.occupant||null;
  if(!target||!target.alive)return null;
  if(spec.targetMode==='ally')return target.team===u.team?target:null;
  if(spec.targetMode==='enemy')return target.team!==u.team?target:null;
  return target;
}
function selectedTargetsForAction(u,spec,cx,cz){ const target=unitAtTargetCell(u,spec,cx,cz); return target?[target]:[]; }
function areaUnits(u,spec,cx,cz){ const out=new Set(); for(const [gx,gz] of aoeCells(u,spec,cx,cz)){ const target=cellAt(gx,gz)?.occupant; if(target&&target.alive&&canAffectUnit(u,spec,target))out.add(target); } return [...out]; }
function targetDistance(u,spec,gx,gz){
  const ux=u.size>1?bossCenterGX(u):u.gx, uz=u.size>1?bossCenterGZ(u):u.gz;
  const dx=Math.abs(gx-ux), dz=Math.abs(gz-uz);
  return spec.extendedMelee?Math.max(dx,dz):dx+dz;
}
function allowsEmptyTileHybridTarget(spec){
  return Boolean(spec&&spec.targetMode==='enemy'&&(spec.mode==='strike'||spec.mode==='retreat')&&(spec.ap||0)<5);
}
function isPureSwapAction(spec){
  return spec&&spec.mode==='swap'&&spec.support&&!spec.offensive&&(spec.power||0)<=0&&!spec.flatDmg;
}
function restoreUnitVisualBaseline(u){
  if(!u||!u.alive||!u.grp)return;
  const baseline=motionBaseline(u); spriteReturnBaseline(u,baseline); u.grp.visible=true; playPixelAnim(u,'idle',false);
  if(u.mat){ u.mat.opacity=1; if(u.mat.color)u.mat.color.set('#ffffff'); }
  if(u.outline&&u.outline.material)u.outline.material.opacity=.44;
  if(u.blob&&u.blob.material)u.blob.material.opacity=COMBAT_PRESENTATION.units.shadowOpacity;
  if(u.teamRing)u.teamRing.material.opacity=COMBAT_PRESENTATION.units.teamRingOpacity;
  if(u.teamRingUnder)u.teamRingUnder.material.opacity=.54;
  if(u.teamGlow)u.teamGlow.material.opacity=u.team==='player'?.16:.18;
}
function rangeCells(u,spec){
  if(spec.self)return [{gx:u.gx,gz:u.gz}];
  const ux=u.size>1?bossCenterGX(u):u.gx, uz=u.size>1?bossCenterGZ(u):u.gz, out=[];
  for(let gx=0;gx<CFG.W;gx++)for(let gz=0;gz<CFG.D;gz++){
    const md=targetDistance(u,spec,gx,gz); if(md<spec.range[0]||md>spec.range[1])continue;
    if(allowsEmptyTileHybridTarget(spec)){
      const tgt=unitAtTargetCell(u,spec,gx,gz); if(tgt){ out.push({gx,gz}); continue; }
      const dc=cellAt(gx,gz); if(dc&&dc.walkable&&!dc.occupant){ out.push({gx,gz}); continue; }
      continue;
    }
    if(spec.revive||spec.targetMode==='ally'||spec.targetMode==='enemy'){
      if(!unitAtTargetCell(u,spec,gx,gz))continue;
      out.push({gx,gz}); continue;
    }
    if(spec.item&&spec.support){ const oc=cellAt(gx,gz)?.occupant; if(!(oc&&oc.alive&&oc.team===u.team))continue; }
    if(spec.dest){ const dc=cellAt(gx,gz); if(!dc||!dc.walkable||(dc.occupant&&dc.occupant!==u))continue; if(spec.mode==='dash'&&gx!==u.gx&&gz!==u.gz)continue; if(spec.mode==='dash'&&!clearLine(u,gx,gz))continue; }
    out.push({gx,gz});
  }
  return out;
}
function clearLine(u,gx,gz){ const dx=Math.sign(gx-u.gx), dz=Math.sign(gz-u.gz); let x=u.gx+dx, z=u.gz+dz, g=0; while((x!==gx||z!==gz)&&g++<40){ const c=cellAt(x,z); if(!c||!c.walkable||c.occupant)return false; x+=dx; z+=dz; } return true; }
function aoeTiles(cx,cz,radius){ const out=[],R=radius+0.001; for(let gx=Math.ceil(cx-radius);gx<=Math.floor(cx+radius);gx++)for(let gz=Math.ceil(cz-radius);gz<=Math.floor(cz+radius);gz++){ if(inBounds(gx,gz)&&eud(gx,gz,cx,cz)<=R)out.push([gx,gz]); } if(!out.length&&inBounds(cx,cz))out.push([cx,cz]); return out; }
function dirTo(u,cx,cz){ const ux=u.size>1?bossCenterGX(u):u.gx, uz=u.size>1?bossCenterGZ(u):u.gz; const dx=cx-ux, dz=cz-uz; if(Math.abs(dx)>=Math.abs(dz)) return {dx:Math.sign(dx)||(u.facing.dx||1),dz:0}; return {dx:0,dz:Math.sign(dz)||1}; }
function lineCells(u,cx,cz,radius){ const d=dirTo(u,cx,cz); const R=Math.max(1,Math.round(radius)); const out=[]; for(let i=-1;i<=R;i++){ const gx=cx+d.dx*i, gz=cz+d.dz*i; if(inBounds(gx,gz))out.push([gx,gz]); } return out.length?out:[[cx,cz]]; }
function coneCells(u,cx,cz,radius){ const d=dirTo(u,cx,cz); const R=radius+0.001; const out=[]; for(let gx=Math.ceil(cx-radius);gx<=Math.floor(cx+radius);gx++)for(let gz=Math.ceil(cz-radius);gz<=Math.floor(cz+radius);gz++){ if(!inBounds(gx,gz)||eud(gx,gz,cx,cz)>R)continue; const vx=gx-cx,vz=gz-cz; if(vx===0&&vz===0){out.push([gx,gz]);continue;} if((vx*d.dx+vz*d.dz)/Math.hypot(vx,vz)>=0.34)out.push([gx,gz]); } return out.length?out:[[cx,cz]]; }
function aoeCells(u,spec,cx,cz){ const sh=spec.shape||'circle'; if(sh==='line')return lineCells(u,cx,cz,spec.radius); if(sh==='cone')return coneCells(u,cx,cz,spec.radius); return aoeTiles(cx,cz,spec.radius); }
function canAffectUnit(caster,spec,target){ if(!target)return false; if(spec.offensive&&target===caster&&!spec.allowSelfDamage)return false; return true; }
// Operator decision 2026-11-11 (D1): a hero's offensive zone spares the hero's allies, unless the skill says it can hit
// them (allowSelfDamage). Enemy zones and items keep striking every unit of the zone.
function zoneSparesAllies(caster,spec){ return Boolean(caster&&caster.team==='player'&&spec.offensive&&!spec.allowSelfDamage&&!spec.item&&((spec.radius||0)>=1||spec.shape)); }
function affectedUnits(u,spec,cx,cz){
  if(spec.revive||spec.targetMode==='ally'||spec.targetMode==='enemy')return selectedTargetsForAction(u,spec,cx,cz);
  const targets=areaUnits(u,spec,cx,cz);
  if(spec.heal||spec.support)return targets.filter(t=>t.team===u.team);
  if(zoneSparesAllies(u,spec)&&!(spec.effects||[]).some(effect=>effect.target==='allies'||effect.target==='all'))return targets.filter(t=>t.team!==u.team);
  return targets;
}
function effectTargets(u,spec,cx,cz,effect,context={}){
  let all;
  if(effect.targetSource==='selected'||effect.kind==='revive')all=context.selectedTargets||selectedTargetsForAction(u,spec,cx,cz);
  else all=areaUnits(u,spec,cx,cz);
  if(effect.kind!=='revive')all=all.filter(target=>target.alive);
  const t=effect.target;
  if(t==='caster'||t==='self')return [u];
  if(t==='allies')return all.filter(target=>target.team===u.team);
  if(t==='enemies')return all.filter(target=>target.team!==u.team);
  if(t==='all')return all;
  return all;
}
function previewAccuracy(att,tgt,spec){ if(spec.support||spec.heal||spec.revive)return 100; let acc=(spec.acc!=null?spec.acc:0.9)*100+Math.floor(effDEX(att)/2)-Math.floor(effDEX(tgt)/3); if(hasS(att,'blind'))acc-=30; if(spec.weaponType==='longbow'&&targetDistance(att,{},tgt.gx,tgt.gz)>=spec.range[1])acc+=5; return Math.round(cl(acc,5,95)); }
function isCrosierAllyHeal(att,tgt,spec){ return Boolean(spec.key==='attack'&&spec.weaponType==='crosier'&&tgt&&tgt.team===att.team); }
function previewPower(att,tgt,spec){ if(isCrosierAllyHeal(att,tgt,spec))return Math.max(1,Math.round(effMAG(att)*0.5)); const healEffect=spec.heal&&spec.effects?spec.effects.find(effect=>effect.kind==='heal'):null; if(healEffect)return Math.max(1,healEffect.healPercent!=null?Math.round(tgt.maxhp*healEffect.healPercent):(healEffect.flatHeal!=null?healEffect.flatHeal:Math.round(effMAG(att)*(healEffect.power||spec.power||1)))+Math.floor(effCHA(att)/4)); if(spec.heal)return Math.max(1,spec.healPercent!=null?Math.round(tgt.maxhp*spec.healPercent):(spec.flatHeal!=null?spec.flatHeal:Math.round(effMAG(att)*spec.power))+Math.floor(effCHA(att)/4)); if(spec.apRestore)return spec.apRestore; if(spec.flatDmg)return Math.max(1,Math.round(spec.flatDmg)); if((spec.power||0)<=0)return 0; const K=12,isMag=spec.weaponType==='rapier'?targetDistance(att,{},tgt.gx,tgt.gz)>=2:spec.type==='mag'; const atk=isMag?effMAG(att):effSTR(att); let def=Math.max(1,effEND(tgt)+Math.floor((isMag?effMAG(tgt):effSTR(tgt))/4)); if(spec.elanPierce) def=Math.max(1,def*(1-spec.elanPierce)); if(spec.penetration) def=Math.max(1,def*(1-spec.penetration)); const orient=orientMult(att,tgt); let d=Math.sqrt(spec.power*K*atk/def)*2*(spec.weaponType==='dagger'&&orient.lab==='DOS'?1.45:orient.m)*dmgTakenMul(tgt); if(spec.elanMul) d*=spec.elanMul; if(spec.damageMultiplier)d*=spec.damageMultiplier; if(spec.bonusVsSize&&tgt.size>1)d*=spec.bonusVsSize; if(spec.bonusVsAfflicted&&Object.keys(tgt.statuses).some(s=>isNegative(s)))d*=spec.bonusVsAfflicted; return Math.max(1,Math.round(d)); }
function hideActionPreview(){ dom.actionPreview.classList.add('hidden'); dom.actionPreview.innerHTML=''; }
function showActionPreview(att,spec,targets,cx,cz){ const primary=targets[0]||null; const crosierHeal=isCrosierAllyHeal(att,primary,spec); const helpful=Boolean(spec.heal||spec.support||spec.revive||spec.apRestore||spec.cure||crosierHeal); const alliesHit=targets.filter(t=>t.team===att.team&&!helpful).filter(()=>!(spec.effects&&spec.effects.length)||spec.effects.some(effect=>effect.kind==='damage'&&effect.target==='all')).length; const estimate=primary?previewPower(att,primary,spec):0; const accuracy=primary?previewAccuracy(att,primary,spec):null; const valueLabel=spec.heal||crosierHeal?'Soin':spec.apRestore?'AP':'Dégâts'; const targetLabel=primary?primary.name:(spec.type==='move'?('Case '+cx+','+cz):(helpful?'Ciblez un allié':'Ciblez un ennemi'));
  dom.actionPreview.innerHTML=renderCombatActionPreview({attacker:att.name,action:spec.name,target:targetLabel,targetCount:targets.length,helpful,cost:spec.ap,accuracy,estimate,valueLabel,alliesHit});
  dom.actionPreview.classList.toggle('is-helpful',helpful); dom.actionPreview.classList.remove('hidden'); }

async function projectile(u,cx,cz,spec){ const isDark=u.kind==='darkmage'; const isHeal=spec.heal||spec.revive; const isBuff=spec.support&&!isHeal&&!spec.offensive; const col=isHeal?0x7ed957:(isBuff?0xffd27a:(spec.type==='mag'?(isDark?0xb06aff:0xff8a3a):0xffe08a));
  const m=new THREE.Mesh(new THREE.SphereGeometry(spec.type==='mag'?0.2:0.13,10,10),new THREE.MeshBasicMaterial({color:col,fog:false,toneMapped:false})); const s=u.grp.position.clone(); s.y+=1.3; s.x+=u.facing.dx*0.4; m.position.copy(s); scene.add(m);
  const e=new THREE.Vector3(wX(cx),tileTop(cx,cz)+0.7,wZ(cz)); await tweenP(m.position,{x:e.x,y:e.y,z:e.z},0.26,easeInOut); disposeVFXMesh(m);
  vfx(isHeal?'heal':(isBuff?'buff':(spec.type==='mag'?(isDark?'dark':'fire'):'arrow')),e);
  if(spec.type==='mag'){ screenShake(0.4,0.3); screenFlash(isDark?'#7a4fff':'#ff8a3a',0.2); } }
function normalizeVfxSearchText(value){ return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
function actionVfxSearchText(spec={},u=null){
  const weapon=u&&u.weapons&&u.weapons[(spec.wi||0)]||u&&u.weapons&&u.weapons[0];
  return normalizeVfxSearchText([spec.key,spec.name,spec.status,spec.type,weapon&&weapon.name,u&&u.name,u&&u.kind].filter(Boolean).join(' '));
}
function vfxTextIncludes(text,terms){ return terms.some(term=>text.includes(term)); }
function getActionVfxPreset(spec={},u=null){
  const presentation=getSkillPresentation(spec);
  if(presentation)return presentation.vfxPreset;
  const basicAttackPreset=getBasicAttackVfxPreset(spec,u);
  if(basicAttackPreset)return basicAttackPreset;
  const text=actionVfxSearchText(spec,u);
  if(spec.item){
    if(spec.revive)return 'support_revive_pillar';
    if(spec.cure)return 'support_holy_aura';
    if(spec.apRestore)return 'bless_aura';
    if(spec.flatDmg||vfxTextIncludes(text,['bombe','bomb','grenade']))return 'impact_explosion_large';
    if(spec.heal||spec.flatHeal)return 'heal_burst';
  }
  if(spec.key==='boss_quake')return 'boss_quake';
  if(spec.key==='boss_slam')return 'boss_slam';
  if(spec.key==='fireball'||spec.key==='flame_wave'||vfxTextIncludes(text,['feu','flamme','ardent']))return 'fireball';
  if(spec.revive)return 'support_revive_pillar';
  if(spec.heal)return 'heal_burst';
  if(spec.cure)return 'support_holy_aura';
  if(spec.key==='bulwark'||spec.key==='boss_guard'||spec.status==='barrier')return 'guard_barrier';
  if(spec.key==='bless'||spec.key==='regen'||spec.apRestore)return 'bless_aura';
  if(spec.type==='debuff'||spec.key==='curse'||spec.key==='provoke'||spec.key==='boss_roar')return 'curse_pulse';
  if(vfxTextIncludes(text,['poison','venin','venimeux','venom','toxique','crochet']))return 'poison_bite';
  if(spec.type==='mag')return 'dark_bolt';
  if(spec.type==='phys'&&spec.range&&spec.range[1]>1)return 'arrow_shot';
  if(spec.key==='whirl')return 'sword_slash';
  if(spec.key==='heavy'||spec.key==='charge'||vfxTextIncludes(text,['masse','massue','marteau','tronc','pierre','lourd']))return 'blunt_impact';
  if(spec.offensive&&spec.type==='phys')return 'sword_slash';
  if(spec.offensive)return 'generic_hit';
  if(spec.support)return 'bless_aura';
  return null;
}
function actionHasSpritesheetVfx(spec={},u=null){
  const actionKey=getActionKeyForPublishedVfx(spec,u);
  if(isActionPublished(actionKey))return true;
  const presetId=getActionVfxPreset(spec,u);
  if(!presetId)return false;
  const preset=getVfxPreset(presetId);
  if(!preset)return false;
  return preset.steps.some(step=>step.type==='spriteSheet'&&isVfxSpriteSheetResolved(step.spriteSheet));
}
function actionHasPreset(spec={},u=null){
  const actionKey=getActionKeyForPublishedVfx(spec,u);
  if(isActionPublished(actionKey))return true;
  const presetId=getActionVfxPreset(spec,u);
  if(!presetId)return false;
  return Boolean(getVfxPreset(presetId));
}
function getActionKeyForPublishedVfx(spec={},u=null){
  const presentation=getSkillPresentation(spec);
  if(presentation)return String(spec.key||'');
  const basicAttackPreset=getBasicAttackVfxPreset(spec,u);
  if(basicAttackPreset)return basicAttackPreset;
  return String(spec.key||'');
}
function playActionVfx(spec,u,targets,cx,cz,visualContext={}){
  const presetId=getActionVfxPreset(spec,u);
  if(!presetId)return null;
  const presentation=getSkillPresentation(spec);
  const actionKey=getActionKeyForPublishedVfx(spec,u);
  const published=isActionPublished(actionKey);
  console.log('[VFX-QA] playActionVfx:',{specKey:spec.key,weaponType:spec.weaponType,staticPresetId:presetId,resolvedActionKey:actionKey,published,candidate:published?(getPublishedDraft(actionKey)?.visualSlots?.[0]?.candidateId||'??'):'N/A'});
  const perTarget=presetId==='heal_burst'||presetId==='bless_aura'||presetId==='guard_barrier'||presetId==='support_holy_aura'||presetId==='arrow_rain';
  const visualTargets=(perTarget&&targets.length>1)?targets.map(target=>[target]):[targets];
  const results=visualTargets.map((group,groupIndex)=>{
    const context=makeActionVfxContext(u,group,cx,cz,spec,visualContext);
    if(published&&!presentation?.cinematic){
      return playPublishedActionVfx({actionKey,fallbackPresetId:presetId,context,vfxSystem:combatVfxSystem});
    }
    return presentation?.cinematic
      ?combatVfxSystem.playCinematic(presentation.cinematic,context,presetId)
      :combatVfxSystem.play(presetId,context);
  }).filter(result=>result.played);
  if(!results.length)return null;
  const completion=Promise.all(results.map(result=>result.completion)).then(()=>undefined);
  void completion.catch(error=>console.warn('[CombatVfx] Action playback failed safely.',error));
  return {played:true,presetId:published?`published_${actionKey}`:presetId,impactTime:Math.max(...results.map(result=>result.impactTime)),completion};
}
function fxUnitRef(t){ return {position:t.grp.position.clone(),height:Math.max(0.8,Math.min(4.4,t.visualHeight||1.9))}; }
/** Battle platform for field-wide ultimates: centre, every cell centre, half extents. */
function fxField(){
  const cells=[]; for(let gx=0;gx<CFG.W;gx++)for(let gz=0;gz<CFG.D;gz++)cells.push({x:wX(gx),y:tileTop(gx,gz),z:wZ(gz)});
  return {center:{x:0,y:0,z:0},cells,halfWidth:CFG.W*CFG.TILE/2,halfDepth:CFG.D*CFG.TILE/2,tile:CFG.TILE};
}
/**
 * Visual weight of an action: its AP cost (a basic attack counts its élan
 * level, not the repeat surcharge), ultimates and boss signatures on top.
 */
/** The weight of an action's sounds: its catalogued cost and the unit's height, never this turn's surcharge. */
function actionSoundWeight(spec,u){ return soundWeight(spec.key==='attack'?(spec.charge||0)+1:spec.item?1:spec.ap,u?.visualHeight); }
function fxPower(spec){
  const presentation=getSkillPresentation(spec),tuning=getActionPresentationTuning(spec);
  const ap=spec.key==='attack'?(spec.charge||0)+1:spec.ap;
  return {ap:Number.isFinite(ap)?ap:2,ultimate:Boolean(presentation?.ultimate)||tuning.tier===6};
}
/** Plays the procedural FX recipe for an action; returns null when no preset applies. */
function playActionFx(spec,u,targets,cx,cz,visualContext={}){
  const presetId=getActionVfxPreset(spec,u); if(!presetId||!u||!u.grp)return null;
  const preset=getVfxPreset(presetId); const resolvedRecipe=resolveFxRecipe(presetId,preset?.tags||[]); const foeWeapon=spec.key==='attack'&&u.team==='foe'?u.weapons?.[spec.wi||0]?.name:undefined,mends=spec.key==='attack'&&spec.weaponType==='crosier'&&targets.length>0&&targets.every(t=>t&&t.team===u.team);
  const recipe=skillFxRecipe(spec.key)||(spec.item?itemFxRecipe(spec.itemId):null)||enemyAttackFxRecipe(foeWeapon)||enemyWeaponFxRecipe(foeWeapon)||(mends?crosierMendFxRecipe():null)||(spec.key==='attack'?withoutGroundMarks(resolvedRecipe):resolvedRecipe);
  const point=visualContext.targetPoint?visualContext.targetPoint.clone():new THREE.Vector3(wX(cx),tileTop(cx,cz),wZ(cz));
  const cells=(spec.radius>=1||spec.shape)?aoeCells(u,spec,cx,cz).filter(([gx,gz])=>inBounds(gx,gz)).map(([gx,gz])=>new THREE.Vector3(wX(gx),tileTop(gx,gz),wZ(gz))):[];
  // A taunt reaches foes that are not targets of the support itself: the effect shows them too (presentation only).
  const provoked=(spec.effects||[]).some(e=>e.target==='enemies'&&e.status==='taunt')?areaUnits(u,spec,cx,cz).filter(t=>t.team!==u.team):[];
  const refs=[...targets,...provoked].filter(t=>t&&t.grp).map(t=>({...fxUnitRef(t),ally:t.team===u.team}));
  const playback=fxDirector.play(recipe,{source:fxUnitRef(u),targets:refs.length?refs:[{position:point.clone(),height:1.6}],point,cells:cells.length?cells:[point.clone()],power:fxPower(spec),field:fxField(),soundWeight:actionSoundWeight(spec,u)});
  // the spotlight stays open on the field shot until the ultimate's wave has rolled out
  if(playback.weight==='ultimate'&&G.spotlight)G.spotlight.hold=playback.completion;
  return {played:true,presetId,impactTime:playback.impactTime,completion:playback.completion,cinematic:playback.cinematic,weight:playback.weight};
}
let speedLinesEl=null,speedLinesTimer=0;
function showSpeedLines(duration,color){
  if(REDUCED_GRAPHICS)return;
  if(!speedLinesEl){ speedLinesEl=document.createElement('div'); speedLinesEl.id='fx-speedlines'; document.body.appendChild(speedLinesEl); }
  speedLinesEl.style.setProperty('--fx-color',color); speedLinesEl.classList.remove('on'); void speedLinesEl.offsetWidth; speedLinesEl.classList.add('on');
  clearTimeout(speedLinesTimer); speedLinesTimer=setTimeout(()=>speedLinesEl&&speedLinesEl.classList.remove('on'),duration*1000);
}
/**
 * Spotlight impact punch: a fast close-up on the hit, then a whip out to the
 * field shot, so the whole result is seen. `hold` keeps the close-up: a
 * single-target ultimate ends on its target.
 */
function cameraPunch(point,duration,hold=false){
  // a choreographed signature keeps its wide shot: the one struck is thrown up and a close-up would lose it
  if(!G.spotlight||G.spotlight.kind!=='spotlight'||REDUCED_GRAPHICS||G._choreoLaunch?.choreo.wide)return;
  const actor=unitShotPoint(G.active)||{x:point.x,z:point.z};
  void cameraDirector.goTo(shotFor('impact',cameraDirector.baseShot,actor,{x:point.x,y:Math.max(0,point.y-1),z:point.z}),0.1,'impact')
    .then(()=>wait(Math.max(0.12,duration*0.3)))
    .then(()=>{ if(!hold&&G.spotlight&&cameraDirector.kind==='impact'){ spotlightRevealField(); return cameraDirector.goTo(shotFor('field',cameraDirector.baseShot,actor,{x:0,z:0}),0.36,'field'); } });
}
/** Field shot: the faded bystanders come back, the wave washes over the whole battlefield. */
function spotlightRevealField(){
  for(const o of G._stageFaded||[]){ if(!o.alive||!o.grp.visible)continue; killTweens(o.mat); tween(o.mat,{opacity:0.92},0.3,easeOutCubic); }
}
function makeActionVfxContext(u,targets,cx,cz,spec={},visualContext={}){
  const tuning=getActionPresentationTuning(spec),presentation=getSkillPresentation(spec);
  // The gameplay resolver already supplies the true target/AoE origin through
  // cx/cz. Keep that point stable even when the first affected unit stands on
  // another tile; target/targetGround anchors remain available for unit hits.
  const targetPoint=visualContext.targetPoint||new THREE.Vector3(wX(cx),tileTop(cx,cz),wZ(cz));
  return {
    scene,camera,sourceUnit:u,targetUnits:targets,
    targetPoint,
    reducedGraphics:REDUCED_GRAPHICS,
    intensity:tuning.intensity,particleScale:tuning.particleScale,durationScale:tuning.durationScale,
    orientation:presentation?.orientation,scaleTier:tuning.scaleTier,presentationScale:tuning.presentationScale,
    staticScaleMultiplier:tuning.staticScaleMultiplier,impactOpacityFloor:tuning.impactOpacityFloor,
    impactRenderOrder:tuning.impactRenderOrder,groundYOffset:tuning.groundYOffset,
    helpers:{wait,screenShake,screenFlash,hitStop,floatText,wX,wZ,tileTop}
  };
}
function playActionVfxAt(presetId,u,targetPoint,spec={}){
  if(!presetId||!u||!targetPoint)return null;
  const point=targetPoint.clone?targetPoint.clone():new THREE.Vector3(targetPoint.x,targetPoint.y,targetPoint.z);
  // Leap landings, teleports and dash arrivals play the procedural recipe of their preset.
  const preset=getVfxPreset(presetId);
  const playback=fxDirector.play(resolveFxRecipe(presetId,preset?.tags||[]),{source:fxUnitRef(u),targets:[{position:point.clone(),height:1.6}],point,cells:[point.clone()],power:fxPower(spec),soundWeight:actionSoundWeight(spec,u)});
  void playback.completion.catch(error=>console.warn('[CombatFx] Movement playback failed safely.',error));
  return {played:true,presetId,impactTime:playback.impactTime,completion:playback.completion};
}
/** The departure or arrival of a moving skill, played on the unit itself. */
function playMoveFx(u,point,spec,phase){
  const recipe=skillMoveFxRecipe(spec.key,phase); if(!recipe)return false;
  const ref=fxUnitRef(u),playback=fxDirector.play(recipe,{source:ref,targets:[ref],point:point.clone(),cells:[point.clone()],power:fxPower(spec),soundWeight:actionSoundWeight(spec,u)});
  void playback.completion.catch(error=>console.warn('[CombatFx] Movement playback failed safely.',error));
  return true;
}
function playFeedbackVfx(presetId,source,target){
  if(!target)return false;
  if(target.grp&&source&&source.grp){
    const preset=getVfxPreset(presetId);
    fxDirector.play(resolveFxRecipe(presetId,preset?.tags||[]),{source:fxUnitRef(source),targets:[fxUnitRef(target)],point:target.grp.position.clone(),cells:[target.grp.position.clone()]});
    return true;
  }
  const cx=target.size>1?bossCenterGX(target):target.gx, cz=target.size>1?bossCenterGZ(target):target.gz;
  const result=combatVfxSystem.play(presetId,makeActionVfxContext(source,[target],cx,cz,{key:presetId,ap:1}));
  if(!result.played)return false;
  void result.completion.catch(error=>console.warn('[CombatVfx] Feedback playback failed safely.',error));
  return true;
}
async function attackAnim(u,spec,cx,cz,targets=[],actionContext={}){ const ctr=new THREE.Vector3(wX(cx),tileTop(cx,cz)+0.6,wZ(cz)); const presentation=getSkillPresentation(spec),preset=getActionMotionPreset(spec),isUltimate=Boolean(presentation?.ultimate),tuning=getActionPresentationTuning(spec),isBossSignature=tuning.tier===6,impactCount=presentation?.impactCount||1,feel=resolveCombatFeel({motionPreset:preset,visualTier:tuning.tier,boss:Boolean(u.boss&&spec.offensive),reducedGraphics:REDUCED_GRAPHICS});
  G._actionShakeFrequency=feel.shakeFrequency;
  const resolveImpact=onceAsync(async()=>{ if(typeof actionContext.onResolveImpact==='function')await actionContext.onResolveImpact(); });
  // Ultimates and boss signatures: the FX charge plays first (the actor powers
  // up in its cast pose), then the strike motion lands on the recipe impact.
  const fxVisualContext=()=>{ const origin=actionContext.origin; return spec.key==='ar_explosive_retreat'&&origin?{targetPoint:new THREE.Vector3(wX(origin.gx),tileTop(origin.gx,origin.gz),wZ(origin.gz))}:{}; };
  let preFx=null,preFxStart=0,choreo=null;
  if((isUltimate||isBossSignature)&&spec.key!=='ro_tumble'){
    preFx=playActionFx(spec,u,targets,cx,cz,fxVisualContext());
    if(preFx&&preFx.cinematic){ preFxStart=performance.now(); playPixelAnim(u,'cast'); floatText(u,isUltimate?'ULTIME':'SIGNATURE',isUltimate?'#ffd86a':'#ffb36a',true); choreo=!REDUCED_GRAPHICS&&targets[0]&&targets[0].alive?choreographyOf(spec.key):null; if(!choreo)await wait(Math.max(0,preFx.impactTime-0.34)); }
    else preFx=null;
  }
  const impact=async()=>{
    // Procedural FX recipes cover every action preset; legacy spritesheet
    // checks only matter when no preset resolves.
    const fxReady=Boolean(getActionVfxPreset(spec,u));
    const hasSpritesheet=fxReady||actionHasSpritesheetVfx(spec,u);
    const hasPreset=fxReady||actionHasPreset(spec,u);
    if(isUltimate&&!preFx){ floatText(u,'ULTIME','#ffd86a',true); if(!hasPreset)screenFlash('#fff0b0',0.07); screenShake(0.20,0.14); }
    else if(isBossSignature&&!preFx){ floatText(u,'SIGNATURE','#ffb36a',true); if(!hasPreset)screenFlash('#ffb36a',0.055); screenShake(0.22,0.16); }
    if(spec.key!=='attack'&&!hasSpritesheet)castTelegraph(u,spec,Boolean(hasPreset));
    if(spec.key==='ro_tumble')return resolveImpact();
    const visualContext=fxVisualContext();
      const generated=preFx||playActionFx(spec,u,targets,cx,cz,visualContext)||playActionVfx(spec,u,targets,cx,cz,visualContext);
      if(generated){ if(!generated.cinematic)for(let i=1;i<impactCount;i++){ await wait(0.12); playActionFx(spec,u,targets,cx,cz,visualContext); } const elapsed=preFx?(performance.now()-preFxStart)/1000:0; await wait(Math.max(0,generated.impactTime-elapsed)); }
      else if(spec.heal||spec.revive||spec.support||spec.apRestore||spec.cure){
        const type=(spec.type==='debuff')?'dark':'heal'; for(const [gx,gz] of aoeCells(u,spec,cx,cz))vfx(type,new THREE.Vector3(wX(gx),tileTop(gx,gz)+0.6,wZ(gz))); screenFlash(spec.type==='debuff'?'#8d5cff':'#bfffc0',0.14);
      } else if(preset==='self_aoe'){
        shockRing(ctr,spec.radius,spec.type==='mag'?0xff8a3a:0xfff0b0); screenShake(0.42,0.32); screenFlash('#fff0b0',0.16); for(const [gx,gz] of aoeCells(u,spec,cx,cz))vfx('hit',new THREE.Vector3(wX(gx),tileTop(gx,gz)+0.6,wZ(gz)));
      } else if(preset==='magic_cast'||preset==='ranged_attack'){
        await projectile(u,cx,cz,spec); if(spec.radius>=1)shockRing(ctr,spec.radius,spec.type==='mag'?0xff8a3a:0xfff0b0);
      } else if(preset==='debuff_cast'){
        if(spec.range&&spec.range[1]>1)await projectile(u,cx,cz,spec); else vfx('dark',ctr); if(spec.radius>=1)shockRing(ctr,spec.radius,0xb06aff);
      } else { vfx('hit',ctr); screenShake(preset==='melee_heavy'?0.46:0.32,preset==='melee_heavy'?0.28:0.22); }
    await resolveImpact();
    const impactHold=Math.max(feel.impactHold,tuning.afterEffectDelay); if(impactHold>0)await wait(impactHold);
  };
  if(choreo)await playChoreography(u,targets[0],choreo,{lead:preFx.impactTime,onImpact:impact}); else await playSpriteMotion(u,preset,{cx,cz,spec,target:targets[0],...tuning,motionDurationScale:tuning.motionDurationScale*feel.motionDurationScale,motionIntensity:tuning.motionIntensity*feel.motionIntensity,onImpact:impact});
  await resolveImpact();
}
async function doMove(u,spec,cx,cz){ setFacing(u,cx,cz); const c=cellAt(cx,cz); const dest=new THREE.Vector3(wX(cx),c.topY,wZ(cz)); const head=dest.clone().add(new THREE.Vector3(0,0.9,0));
  const motion=scaledSpriteMotionPreset(SPRITE_MOTION_PRESETS[getActionMotionPreset(spec)]||SPRITE_MOTION_PRESETS.melee_light,getActionPresentationTuning(spec));
  actionCam(head); logMsg(u.name+' → '+spec.name);
  if(spec.mode==='teleport'){
    const departure=u.grp.position.clone().add(new THREE.Vector3(0,0.9,0)),preset=getActionVfxPreset(spec,u),ownFx=hasSkillMoveFx(spec.key),shared=!ownFx&&preset==='teleport_burst';
    if(ownFx)playMoveFx(u,departure,spec,'depart'); else if(shared)playActionVfxAt(preset,u,departure,spec); else vfx('dark',departure);
    if(!ownFx&&!shared)screenFlash('#b9a0ff',0.14); await tweenP(u.mat,{opacity:0},motion.cast,easeOutCubic); placeUnit(u,cx,cz,true);
    if(ownFx)playMoveFx(u,head,spec,'arrive'); else if(shared)playActionVfxAt(preset,u,head,spec); else vfx('dark',head);
    if(!ownFx&&!shared)screenFlash('#9fe7ff',0.16); await tweenP(u.mat,{opacity:1},motion.recoil,easeOutCubic);
  }
  else if(spec.mode==='leap'){
    const from=u.grp.position.clone(),ownFx=hasSkillMoveFx(spec.key); if(ownFx)playMoveFx(u,from,spec,'depart'); placeUnit(u,cx,cz); await tweenP(u.grp.position,{x:(from.x+dest.x)/2,y:Math.max(from.y,dest.y)+motion.jumpHeight,z:(from.z+dest.z)/2},motion.jumpUp,easeOutCubic); await tweenP(u.grp.position,{x:dest.x,y:dest.y,z:dest.z},motion.jumpDown,easeInOut);
    if(ownFx)playMoveFx(u,head,spec,'arrive');
    else { if(!playActionVfxAt(getActionVfxPreset(spec,u),u,head,spec)&&spec.key!=='ar_explosive_retreat')vfx('hit',head);
      if(spec.key!=='ar_explosive_retreat')screenShake(0.32,0.22); }
  }
  else { const ownFx=hasSkillMoveFx(spec.key); if(ownFx)playMoveFx(u,u.grp.position.clone(),spec,'depart'); placeUnit(u,cx,cz); await tweenP(u.grp.position,{x:dest.x,y:dest.y,z:dest.z},motion.dash||0.2,easeOutCubic); screenShake(0.5,0.3); if(ownFx)playMoveFx(u,head,spec,'arrive'); else if(!playActionVfxAt(getActionVfxPreset(spec,u),u,head,spec)){ screenFlash('#fff0b0',0.16); vfx('hit',head); }
    if(spec.impact){ const hits=aliveUnits().filter(t=>t.team!==u.team&&(Math.abs(t.gx-cx)+Math.abs(t.gz-cz)===1)); for(const t of hits){ const impactSpec={type:'phys',power:spec.power||8}; const crit=tacticalRnd()<critChance(u,t,impactSpec); let {dmg}=computeDamage(u,t,impactSpec); if(crit)dmg=Math.round(dmg*1.5); if(spec.damageMultiplier)dmg=Math.round(dmg*spec.damageMultiplier); floatText(t,(crit?'✦ ':'')+'-'+dmg,crit?'#ffd700':'#ffffff',crit); if(crit){ if(!playFeedbackVfx('critical_hit',u,t)){ screenShake(0.5,0.3); screenFlash('#fff3b0',0.18); vfx('crit',t.grp.position.clone().add(new THREE.Vector3(0,1,0))); } logMsg('Coup critique !'); } await applyDamage(t,dmg,u); if(G.over)break; if(t.alive&&crit&&isBreakOpen(t)){ applyStatus(t,'staggered',1); logMsg('Coup critique sur cible essoufflée — Brisé !'); } if(t.alive&&spec.impact.status)applyStatus(t,spec.impact.status,spec.impact.statusTurns); await wait(0.06); } } }
  await wait(0.12); }
function unitCenter(u){ return {gx:u.size>1?bossCenterGX(u):u.gx,gz:u.size>1?bossCenterGZ(u):u.gz}; }
function isFreeSkillTile(gx,gz){ const c=cellAt(gx,gz); return !!(c&&c.walkable&&!c.occupant); }
function findStrikeDestination(u,target){
  if(!target)return null;
  const from=unitCenter(u), to=unitCenter(target), awayX=Math.sign(to.gx-from.gx)||1, awayZ=Math.sign(to.gz-from.gz), options=[], seen=new Set();
  const footprint=target.size>1?bossCells(target):[target.cell()];
  for(const cell of footprint)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const gx=cell.gx+dx,gz=cell.gz+dz,key=gx+','+gz;
    if(!seen.has(key)&&isFreeSkillTile(gx,gz)){ seen.add(key); options.push({gx,gz}); }
  }
  const score=option=>((option.gx-to.gx)*awayX+(option.gz-to.gz)*awayZ)*4-Math.abs(option.gx-from.gx)-Math.abs(option.gz-from.gz);
  return options.sort((a,b)=>score(b)-score(a))[0]||null;
}
function findRetreatDestination(u,threat,distance=1){
  const from=unitCenter(u), other=threat?unitCenter(threat):null;
  let dx=other?Math.sign(from.gx-other.gx):-(u.facing?.dx||1), dz=other?Math.sign(from.gz-other.gz):-(u.facing?.dz||0);
  if(Math.abs(dx)>=Math.abs(dz)){ dx=dx||-(u.facing?.dx||1); dz=0; } else { dz=dz||-(u.facing?.dz||1); dx=0; }
  for(let step=distance;step>=1;step--){ const gx=u.gx+dx*step,gz=u.gz+dz*step; if(isFreeSkillTile(gx,gz))return {gx,gz}; }
  const candidates=[];
  for(const [cx,cz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const gx=u.gx+cx,gz=u.gz+cz; if(isFreeSkillTile(gx,gz))candidates.push({gx,gz}); }
  if(!candidates.length)return null;
  const score=option=>other?Math.abs(option.gx-other.gx)+Math.abs(option.gz-other.gz):0;
  return candidates.sort((a,b)=>score(b)-score(a))[0];
}
async function swapUnits(a,b,spec={}){
  if(!a||!b||a.size>1||b.size>1)return false;
  const aCell=a.cell(),bCell=b.cell(); if(!aCell||!bCell)return false;
  const aPos={gx:a.gx,gz:a.gz},bPos={gx:b.gx,gz:b.gz};
  try{
    const aDeparture=a.grp.position.clone().add(new THREE.Vector3(0,0.85,0)),bDeparture=b.grp.position.clone().add(new THREE.Vector3(0,0.85,0));
    const preset=getActionVfxPreset(spec,a),ownFx=hasSkillMoveFx(spec.key);
    if(ownFx){ playMoveFx(a,aDeparture,spec,'depart'); playMoveFx(b,bDeparture,spec,'depart'); }
    else if(preset==='teleport_burst'){ playActionVfxAt(preset,a,aDeparture,spec); playActionVfxAt(preset,b,bDeparture,spec); }
    else { vfx('dark',aDeparture); vfx('dark',bDeparture); }
    killSpriteMotion(a); killSpriteMotion(b);
    await Promise.all([tweenP(a.mat,{opacity:0.2},0.12,easeOutCubic),tweenP(b.mat,{opacity:0.2},0.12,easeOutCubic)]);
    aCell.occupant=b; bCell.occupant=a;
    a.gx=bPos.gx; a.gz=bPos.gz; b.gx=aPos.gx; b.gz=aPos.gz;
    a.grp.position.set(wX(a.gx),bCell.topY,wZ(a.gz)); b.grp.position.set(wX(b.gx),aCell.topY,wZ(b.gz));
    const aArrival=a.grp.position.clone().add(new THREE.Vector3(0,0.85,0)),bArrival=b.grp.position.clone().add(new THREE.Vector3(0,0.85,0));
    if(ownFx){ playMoveFx(a,aArrival,spec,'arrive'); playMoveFx(b,bArrival,spec,'arrive'); }
    else if(preset==='teleport_burst'){ playActionVfxAt(preset,a,aArrival,spec); playActionVfxAt(preset,b,bArrival,spec); }
    else { vfx('dark',aArrival); vfx('dark',bArrival); }
    await Promise.all([tweenP(a.mat,{opacity:1},0.14,easeOutCubic),tweenP(b.mat,{opacity:1},0.14,easeOutCubic)]);
    return true;
  } finally { if(a.alive)restoreUnitVisualBaseline(a); if(b.alive)restoreUnitVisualBaseline(b); }
}
async function performSkillMovement(u,spec,cx,cz,context={}){
  const selected=(context.selectedTargets||[])[0]||null;
  if(spec.mode==='swap'){
    if(!await swapUnits(u,selected,spec)){ toast('Échange impossible'); return false; }
    return true;
  }
  if(spec.mode==='strike'){
    const dest=findStrikeDestination(u,selected);
    if(!dest){ toast('Aucune case libre derrière la cible'); return false; }
    await doMove(u,{...spec,type:'move',mode:'teleport',dest:true,impact:null,ap:0},dest.gx,dest.gz);
    if(selected){ const center=unitCenter(selected); setFacing(u,center.gx,center.gz); }
    return true;
  }
  if(spec.mode==='retreat'){
    const threat=(selected&&selected!==u?selected:null)||aliveUnits().filter(target=>target.team!==u.team).sort((a,b)=>{ const ac=unitCenter(a),bc=unitCenter(b); return Math.abs(ac.gx-u.gx)+Math.abs(ac.gz-u.gz)-Math.abs(bc.gx-u.gx)-Math.abs(bc.gz-u.gz); })[0]||null;
    const dest=findRetreatDestination(u,threat,1);
    if(!dest){ toast('Aucun repli possible'); return false; }
    await doMove(u,{...spec,type:'move',mode:'leap',dest:true,impact:null,ap:0},dest.gx,dest.gz);
    if(threat){ const center=unitCenter(threat); setFacing(u,center.gx,center.gz); }
    return true;
  }
  if(spec.dest){ await doMove(u,spec,cx,cz); return true; }
  return false;
}
let actionFeedbackSerial=0;
function applyAdditionalStatus(u,spec,cx,cz,context={}){
  if(!spec.additionalStatus)return;
  const selected=context.selectedTargets||[];
  let targets=[];
  switch(spec.additionalStatusTarget||'enemies'){
    case 'self': targets=[u]; break;
    case 'selected': targets=selected; break;
    case 'casterAndSelected': targets=[u,...selected]; break;
    case 'allies': targets=areaUnits(u,spec,cx,cz).filter(target=>target.team===u.team); break;
    case 'enemies': targets=areaUnits(u,spec,cx,cz).filter(target=>target.team!==u.team); break;
    default: targets=areaUnits(u,spec,cx,cz).filter(target=>target.team!==u.team); break;
  }
  for(const target of [...new Set(targets)])if(target&&target.alive){ applyStatus(target,spec.additionalStatus,spec.additionalStatusTurns||1); if(spec.additionalStatus==='taunt')target._taunter=u; }
}
async function executeActionCore(u,spec,cx,cz){ if(spec.item&&itemsForbidden())return; if(isSkillSpec(spec)&&hasS(u,'silence'))return;restoreUnitFocus(); hideActionPreview(); G.busy=true; closeMenus(); clearHL(); G.actionSettlement={unit:u,knockOuts:0};
  const context={origin:{gx:u.gx,gz:u.gz},selectedTargets:selectedTargetsForAction(u,spec,cx,cz)};
  const emptyHybridTarget=allowsEmptyTileHybridTarget(spec)&&context.selectedTargets.length===0;
  if(emptyHybridTarget){
    const moveSpec=spec.mode==='strike'?{...spec,type:'move',mode:'teleport',dest:true,impact:null,ap:0}:{...spec,type:'move',mode:'leap',dest:true,impact:null,ap:0};
    await doMove(u,moveSpec,cx,cz);
    payActionCost(u,spec); G.skillMovedThisTurn=true; if(G.movedThisTurn)G.movedBeforeAct=true; G.startGX=u.gx; G.startGZ=u.gz;
    restoreUnitVisualBaseline(u); refreshPanel(u); await restoreCam(); G.busy=false; checkEnd(); return;
  }
  const isStandaloneMove=spec.type==='move'&&(!spec.effects||spec.effects.length===0)&&!['swap','strike','retreat'].includes(spec.mode);
  if(isStandaloneMove){ await doMove(u,spec,cx,cz); applyAdditionalStatus(u,spec,cx,cz,context); payActionCost(u,spec); G.skillMovedThisTurn=true; if(G.movedThisTurn)G.movedBeforeAct=true; G.startGX=u.gx; G.startGZ=u.gz; refreshPanel(u); await restoreCam(); G.busy=false; checkEnd(); return; }
  const pureSwapAction=isPureSwapAction(spec);
  if(pureSwapAction){
    const moved=await performSkillMovement(u,spec,cx,cz,context); if(!moved){ await restoreCam(); G.busy=false; return; }
    G.skillMovedThisTurn=true; if(G.movedThisTurn)G.movedBeforeAct=true; G.startGX=u.gx; G.startGZ=u.gz;
    applyAdditionalStatus(u,spec,cx,cz,context);
    payActionCost(u,spec);
    restoreUnitVisualBaseline(u); for(const t of context.selectedTargets)restoreUnitVisualBaseline(t);
    refreshPanel(u); await restoreCam(); G.busy=false; checkEnd(); return;
  }
  const hasSkillMovement=Boolean(spec.dest||spec.mode==='swap'||spec.mode==='strike'||spec.mode==='retreat'),moveBefore=hasSkillMovement&&spec.movePhase==='before';
  let impactCx=cx,impactCz=cz;
  if(moveBefore){ const moved=await performSkillMovement(u,spec,cx,cz,context); if(!moved){ await restoreCam(); G.busy=false; return; } G.skillMovedThisTurn=true; if(G.movedThisTurn)G.movedBeforeAct=true; G.startGX=u.gx; G.startGZ=u.gz; restoreUnitVisualBaseline(u); if(spec.mode!=='strike'&&spec.mode!=='swap'){ impactCx=u.gx; impactCz=u.gz; } }
  if(!spec.self){ const target=context.selectedTargets[0]; if(target){ const center=unitCenter(target); setFacing(u,center.gx,center.gz); } else setFacing(u,impactCx,impactCz); }
  const targets=context.selectedTargets.length&&(spec.revive||spec.targetMode==='ally'||spec.targetMode==='enemy')?context.selectedTargets:affectedUnits(u,spec,impactCx,impactCz);
  if(spec.key==='attack'&&spec.weaponType==='rapier'&&targets.length){ const t=targets[0]; const dist=Math.abs((u.size>1?bossCenterGX(u):u.gx)-t.gx)+Math.abs((u.size>1?bossCenterGZ(u):u.gz)-t.gz); spec.type=dist>=2?'mag':'phys'; }
  logMsg(u.name+' → '+spec.name);
  const hitBeat=targets.length>1?ZONE_HIT_BEAT:0;
  await presentActionEnter(u,targets,spec);
  let signalImpact,finishImpact;
  const impactStarted=new Promise(resolve=>{signalImpact=resolve;}),impactFinished=new Promise(resolve=>{finishImpact=resolve;});
  // Align the isolated runtime-frame proof with the real attack choreography,
  // after Stage lead-in/settle rather than consuming it during the transition.
  const family=SIGNATURE_SKILLS.includes(spec.key)?null:combatLaunchSound(spec,getActionMotionPreset(spec)),held=spec.key==='attack'&&u.team==='foe'?enemyWeaponLaunchSound(u.weapons?.[spec.wi||0]?.name):null;
  const launchSound=family==='bow-release'?held||family:family; if(launchSound)combatCue(launchSound,'launch');
  const animation=attackAnim(u,spec,impactCx,impactCz,targets,{...context,onResolveImpact:async()=>{signalImpact(); await impactFinished;}});
  await Promise.race([impactStarted,animation]);
  const _preState=new Map(); _preState.set(u,{alive:u.alive,hp:u.hp,statuses:new Set(Object.keys(u.statuses))}); for(const _t of targets)_preState.set(_t,{alive:_t.alive,hp:_t.hp,statuses:new Set(Object.keys(_t.statuses))});
  try{
  if(spec.item&&spec.itemId&&!spec.revive)G.inv[spec.itemId]=Math.max(0,(G.inv[spec.itemId]||0)-1);
  // Process effects[] if present (multi-effect system)
  if(spec.effects&&spec.effects.length){
    let totalDamageDealt=0;
    for(const eff of spec.effects){
      if(eff.kind==='move'){ await doMove(u,{...spec,mode:eff.moveMode||spec.mode,type:'move',ap:0},impactCx,impactCz); G.skillMovedThisTurn=true; if(G.movedThisTurn)G.movedBeforeAct=true; G.startGX=u.gx; G.startGZ=u.gz; continue; }
      if(eff.kind==='hp_cost'){ if(eff.target==='caster'||eff.target==='self'){ const cost=Math.round(u.maxhp*(eff.hpCostPercent||0)); u.hp=Math.max(1,u.hp-cost); floatText(u,'-'+cost,'#ff5a4a',true); refreshPanel(u); } continue; }
      const etgts=effectTargets(u,spec,impactCx,impactCz,eff,context);
      if(eff.kind==='damage'){
        for(const t of etgts){ if(!rollHit(u,t,spec)){ combatCue('miss','miss',t.id); floatText(t,'RATÉ','#cfd6e6'); continue; }
          const dmgSpec={type:eff.damageType||spec.type,power:eff.power||spec.power,penetration:eff.penetration||spec.penetration,crit:spec.crit,elanPierce:spec.elanPierce,elanMul:spec.elanMul};
          const crit=!spec.flatDmg&&tacticalRnd()<critChance(u,t,spec); let {dmg,lab}=computeDamage(u,t,dmgSpec); if(crit)dmg=Math.round(dmg*1.5);
          if(spec.damageMultiplier)dmg=Math.round(dmg*spec.damageMultiplier);
          if(spec.bonusVsSize&&t.size>1)dmg=Math.round(dmg*spec.bonusVsSize);
          if(spec.bonusVsAfflicted&&Object.keys(t.statuses).some(s=>isNegative(s)))dmg=Math.round(dmg*spec.bonusVsAfflicted);
          floatText(t,(crit?'✦ ':'')+'-'+dmg,crit?'#ffd700':'#ffffff',lab==='DOS'||crit);
          if(crit){ if(!playFeedbackVfx('critical_hit',u,t)){ screenShake(0.5,0.3); screenFlash('#fff3b0',0.18); vfx('crit',t.grp.position.clone().add(new THREE.Vector3(0,1,0))); } logMsg('Coup critique !'); }
          await applyDamage(t,dmg,u,{critical:crit,magic:(spec.type==='mag'),beat:hitBeat}); totalDamageDealt+=dmg; if(G.over)break;
          if(t.alive&&crit&&isBreakOpen(t)){ applyStatus(t,'staggered',1); logMsg('Coup critique sur cible essoufflée — Brisé !'); }
          if(t.alive&&eff.status){ applyStatus(t,eff.status,eff.statusTurns); if(eff.status==='taunt')t._taunter=u; }
        }
      } else if(eff.kind==='heal'){
        for(const t of etgts){ const amt=eff.healPercent!=null?Math.round(t.maxhp*eff.healPercent):(eff.flatHeal!=null?eff.flatHeal:Math.round(effMAG(u)*(eff.power||spec.power||1)))+Math.floor(effCHA(u)/4); applyHeal(t,amt); }
      } else if(eff.kind==='status'){
        for(const t of etgts){ applyStatus(t,eff.status,eff.statusTurns); if(eff.status==='taunt')t._taunter=u; }
      } else if(eff.kind==='revive'){
        for(const t of etgts){ if(!t.alive&&t.downed)reviveUnit(t,Math.round(t.maxhp*(spec.power||0.5))); }
      } else if(eff.kind==='dispel'){
        // Removing protections reads DISSIPÉ, in the colour of a harmful status; cleansing ailments stays PURIFIÉ (OD-2026-11-13-F).
        const stripped=eff.dispelType==='positive', dispelLabel=stripped?'DISSIPÉ':'PURIFIÉ', dispelColor=stripped?'#ff9a4a':'#7ed957';
        for(const t of etgts){ let n=0; for(const s in t.statuses){ const neg=isNegative(s),pos=!neg; if((eff.dispelType==='negative'&&neg)||(eff.dispelType==='positive'&&pos)||(eff.dispelType==='all')){ delete t.statuses[s]; n++; } } if(n)combatCue('support','cleanse',t.id); if(!G.stage)floatText(t,n?dispelLabel:'—',n?dispelColor:'#cfd6e6',true); refreshPanel(t); }
      } else if(eff.kind==='lifesteal'){
        // processed after all damage effects
      } else if(eff.kind==='ap_restore'){
        for(const t of etgts){ if(grantAp(t,eff.apRestore||spec.apRestore||1))combatCue('support','ap',t.id); floatText(t,'+'+(eff.apRestore||spec.apRestore||1)+' PA','#7fd0ff',true); flashUnit(t,'#bfe0ff'); refreshPanel(t); }
      }
      await wait(0.1);
    }
    // Lifesteal processing: heal caster based on total damage dealt
    const lsEffect=spec.effects.find(e=>e.kind==='lifesteal');
    if(lsEffect&&totalDamageDealt>0&&u.alive){ const lsPct=lsEffect.lifestealPercent||0; const healAmt=Math.round(totalDamageDealt*lsPct); if(healAmt>0){ applyHeal(u,healAmt); } }
  } else if(spec.heal){ for(const t of targets)applyHeal(t,spec.healPercent!=null?Math.round(t.maxhp*spec.healPercent):(spec.flatHeal!=null?spec.flatHeal:Math.round(effMAG(u)*spec.power))+Math.floor(effCHA(u)/4)); await wait(0.25); }
  else if(spec.revive){ let revived=0; for(const t of targets){ if(!t.alive&&t.downed&&t.team===u.team){ reviveUnit(t,Math.round(t.maxhp*spec.power)); revived++; } } if(revived>0&&spec.item&&spec.itemId)G.inv[spec.itemId]=Math.max(0,(G.inv[spec.itemId]||0)-1); await wait(0.25); }
  else if(spec.apRestore){ for(const t of targets){ if(grantAp(t,spec.apRestore))combatCue('support','ap',t.id); floatText(t,'+'+spec.apRestore+' PA','#7fd0ff',true); flashUnit(t,'#bfe0ff'); refreshPanel(t); } await wait(0.25); }
  else if(spec.cure){ for(const t of targets){ let n=0; for(const s in t.statuses){ if(isNegative(s)){ delete t.statuses[s]; n++; } } if(n)combatCue('support','cleanse',t.id); if(!G.stage)floatText(t,n?'PURIFIÉ':'—',n?'#7ed957':'#cfd6e6',true); flashUnit(t,'#bfffc0'); refreshPanel(t); } await wait(0.25); }
  else { let basicDmg=0; for(const t of targets){ const friendly=t.team===u.team;
      if(spec.key==='attack'&&spec.weaponType==='crosier'&&friendly&&t.alive){ const healAmt=Math.max(1,Math.round(effMAG(u)*0.5)); applyHeal(t,healAmt); await wait(0.1); continue; }
      if((spec.power||0)<=0&&!spec.flatDmg){ if(rollHit(u,t,spec)){ if(spec.status){ applyStatus(t,spec.status,spec.statusTurns); if(spec.status==='taunt')t._taunter=u; const sn=(STATUS[spec.status]&&STATUS[spec.status].name)||spec.status; if(!G.stage)floatText(t,sn.toUpperCase()+' !','#ff9a4a',true); await wait(hitBeat||0.15); } } else { combatCue('miss','miss',t.id); floatText(t,'RATÉ','#cfd6e6'); await wait(hitBeat||0.15); } continue; }
      if(!rollHit(u,t,spec)){ combatCue('miss','miss',t.id); floatText(t,'RATÉ','#cfd6e6'); await wait(hitBeat||0.15); continue; }
      const crit=!spec.flatDmg&&tacticalRnd()<critChance(u,t,spec); let {dmg,lab}=spec.flatDmg?{dmg:Math.max(1,Math.round(spec.flatDmg*tacticalRnd(0.85,1.15))),lab:'face'}:computeDamage(u,t,spec); if(crit)dmg=Math.round(dmg*1.5);
      if(!spec.flatDmg){ if(spec.damageMultiplier)dmg=Math.round(dmg*spec.damageMultiplier); if(spec.bonusVsSize&&t.size>1)dmg=Math.round(dmg*spec.bonusVsSize); if(spec.bonusVsAfflicted&&Object.keys(t.statuses).some(s=>isNegative(s)))dmg=Math.round(dmg*spec.bonusVsAfflicted); }
      floatText(t,(crit?'✦ ':'')+'-'+dmg,crit?'#ffd700':(friendly?'#ffd27a':'#ffffff'),lab==='DOS'||crit);
      if(crit){
        if(!playFeedbackVfx('critical_hit',u,t)){ screenShake(0.5,0.3); screenFlash('#fff3b0',0.18); vfx('crit',t.grp.position.clone().add(new THREE.Vector3(0,1,0))); }
        logMsg('Coup critique !');
      }
      if(lab==='DOS')floatText({grp:{position:t.grp.position.clone().add(new THREE.Vector3(0,0.3,0))},gx:t.gx,gz:t.gz},'DOS !','#ff5a4a');
      await applyDamage(t,dmg,u,{critical:crit,magic:(spec.type==='mag'),beat:hitBeat}); basicDmg=dmg; if(G.over)break; if(t.alive&&crit&&isBreakOpen(t)){ applyStatus(t,'staggered',1); logMsg('Coup critique sur cible essoufflée — Brisé !'); } if(t.alive&&spec.status){ applyStatus(t,spec.status,spec.statusTurns); if(spec.status==='taunt')t._taunter=u; } }
    if(spec.key==='attack'&&spec.weaponType==='scythe'&&u.alive&&basicDmg>0){ applyHeal(u,Math.max(1,Math.round(basicDmg*0.10))); }
    if(spec.key==='attack'&&spec.weaponType==='hand_cannon'){ const splashTgts=aliveUnits().filter(st=>st.team!==u.team&&st.alive&&Math.abs(st.gx-impactCx)+Math.abs(st.gz-impactCz)===1); for(const st of splashTgts){ const sd=Math.max(1,Math.round(basicDmg*0.25)); floatText(st,'-'+sd,'#ffaa6a'); await applyDamage(st,sd,u); if(G.over)break; await wait(0.06); } }
    if(spec.key==='attack'&&spec.weaponType==='greatsword'&&u.alive&&basicDmg>0&&tacticalRnd()<(0.20+(isBreakOpen(targets[0])?0.20:0))){ const t=targets[0]; if(t&&t.alive){ applyStatus(t,'curse',2); } }
    if(spec.key==='attack'&&spec.weaponType==='holy_mace'&&u.alive&&basicDmg>0&&tacticalRnd()<0.20){ applyHeal(u,Math.max(1,Math.round(u.maxhp*0.08))); }
    if(spec.key==='attack'&&spec.weaponType==='long_spear'&&u.alive&&basicDmg>0&&tacticalRnd()<0.25){ const t=targets[0]; if(t){ const dx=Math.sign(t.gx-u.gx),dz=Math.sign(t.gz-u.gz); const pierceTgt=aliveUnits().find(st=>st.team!==u.team&&st.alive&&st.gx===t.gx+dx&&st.gz===t.gz+dz); if(pierceTgt){ const pd=Math.max(1,Math.round(basicDmg*0.75)); floatText(pierceTgt,'PERCE ! -'+pd,'#ffaa6a',true); await applyDamage(pierceTgt,pd,u); } } }
    if(spec.key==='attack'&&spec.weaponType==='grimoire'&&u.alive&&basicDmg>0&&tacticalRnd()<0.20){ grantAp(u,2); floatText(u,'+2 PA','#7fd0ff',true); refreshPanel(u); }
    if(spec.key==='attack'&&spec.weaponType==='wand'&&u.alive&&basicDmg>0&&tacticalRnd()<(0.25+(isBreakOpen(targets[0])?0.20:0))){ const t=targets[0]; if(t&&t.alive){ const neg=['burn','poison','slow','weak','curse','blind','root','silence']; const rs=neg[Math.floor(tacticalRnd()*neg.length)]; applyStatus(t,rs,2); } }
    if(spec.key==='attack'&&spec.weaponType==='shuriken'&&u.alive&&basicDmg>0&&tacticalRnd()<0.25){ const t=targets[0]; if(t&&t.alive){ floatText(u,'DOUBLE !','#ffd27a',true); const sd=Math.max(1,Math.round(basicDmg*0.75)); floatText(t,'-'+sd,'#ffd27a'); await applyDamage(t,sd,u); } }
    if(spec.key==='attack'&&spec.basicAttackStatus&&basicDmg>0){ for(const t of targets){ if(t.alive&&t.team!==u.team&&tacticalRnd()<spec.basicAttackStatus.chance){ applyStatus(t,spec.basicAttackStatus.status,spec.basicAttackStatus.turns); } } }
    await wait(0.15); }
  } finally { finishImpact(); }
  await animation;
  if(hasSkillMovement&&!moveBefore){ const moved=await performSkillMovement(u,spec,cx,cz,context); if(moved){G.skillMovedThisTurn=true; if(G.movedThisTurn)G.movedBeforeAct=true; G.startGX=u.gx; G.startGZ=u.gz; restoreUnitVisualBaseline(u);} }
  applyAdditionalStatus(u,spec,impactCx,impactCz,context);
  // Post-action upgrade effects
  if(spec.selfHealPercent&&u.alive){ const healAmt=Math.round(u.maxhp*spec.selfHealPercent); if(healAmt>0)applyHeal(u,healAmt); }
  if(spec.dispelAllies){ const allies=G.units.filter(t=>t.alive&&t.team===u.team); for(const t of allies){ let n=0; for(const s in t.statuses){ if(isNegative(s)){ delete t.statuses[s]; n++; } } if(n&&!G.stage)floatText(t,'PURIFIÉ','#7ed957',true); refreshPanel(t); } }
  if(spec.stealBuffs){ for(const t of targets){ if(t.alive&&t.team!==u.team){ for(const s in t.statuses){ if(!isNegative(s)){ u.statuses[s]=t.statuses[s]; delete t.statuses[s]; } } refreshPanel(t); } } refreshPanel(u); }
  const knockOutsThisAction=payActionCost(u,spec);
  if(spec.key==='attack'&&!spec.fury){ G.basicAttacksThisTurn++; } if(spec.item){ G.itemsUsedThisTurn++; G.itemsUsedTotal++; } if(spec.clanSupportId)G.supportsUsed.add(spec.clanSupportId);
  if(knockOutsThisAction>0&&u===G.active){ G.basicAttacksThisTurn=0; G.itemsUsedThisTurn=0; }
  if(G.movedThisTurn)G.movedBeforeAct=true; refreshPanel(u);
  await presentActionExit(); G.busy=false; checkEnd();
}
async function executeAction(u,spec,cx,cz){
  G._actionFeedbackToken='action-'+(++actionFeedbackSerial); soundAction=G._actionFeedbackToken; G._actionShakeFrequency=18;
  combatAudio.level('action');
  try { await executeActionCore(u,spec,cx,cz); }
  finally {
    settleUnpaidKnockOuts(u);
    try { if(G.spotlight)await presentActionExit(); else restoreUnitFocus(); }
    finally { combatAudio.level('reflection'); soundAction=null; if(u&&u.alive)restoreUnitVisualBaseline(u); G.busy=false; }
  }
}

// ============================= ENEMY AI =============================
function skillHasDamage(spec){ if(spec.offensive&&(spec.power||0)>0)return true; if(spec.effects&&spec.effects.some(e=>e.kind==='damage'))return true; return false; }
// An effect aimed at the enemies (Serment rompu's dispel, OD-2026-11-13-F C4) is never a support for the AI.
function skillHasSupport(spec){ if(spec.heal||spec.support||spec.cure||spec.apRestore)return true; if(spec.effects&&spec.effects.some(e=>e.target!=='enemies'&&(e.kind==='heal'||e.kind==='status'||e.kind==='dispel'||e.kind==='ap_restore')))return true; return false; }
function simAt(u,st){ return Object.assign(Object.create(Object.getPrototypeOf(u)),u,{gx:st.gx,gz:st.gz}); }
function nearestDist(st,arr){ let m=1e9; for(const a of arr){ const d=Math.abs(st.gx-a.gx)+Math.abs(st.gz-a.gz); if(d<m)m=d; } return m; }
// Boss and elite tempo. Their ultimate cooldown (4 turns, operator decision 2026-11-11) drives one cycle that escalates:
// a light action, the heavy skill two turns before the ultimate, a held charge (the CHARGE telegraph), then the ultimate as soon as the cooldown
// reaches 0. The AI keeps an AP reserve for the next step instead of spending everything, so it does not end its turns
// on 0 AP (Essoufflé, open to a breaking critical) and still reaches its ultimate. Rules mirrored from beginTurn
// (boss and elite regen) and endTurn (Souffle +1 PA when a turn ends with AP left).
const BOSS_TEMPO_RULES=Object.freeze({regen:BOSS_ELITE_AP_REGEN,breath:1,chargeHold:3});
function bossTempoOf(u){
  if(!(u.boss||u.elite))return null;
  if(!u._tempoProfile)u._tempoProfile=bossTempoProfile(u.skills.map(id=>SKILLS[id]).filter(def=>def&&(def.offensive||(def.effects&&def.effects.some(e=>e.kind==='damage')))).map(def=>def.ap));
  return u._tempoProfile;
}
function bossSpendableAp(u){
  const profile=bossTempoOf(u); if(!profile)return u.ap;
  if(profile.ultimateCost!==null&&u._ultCooldown===0&&u.ap>=profile.ultimateCost)return u.ap;
  return Math.max(0,u.ap-bossApReserve(u._ultCooldown,profile,{maxap:u.maxap,...BOSS_TEMPO_RULES}));
}
// Mutisme (noSkill) blocks every skill, for every team (final audit 2026-11-11, A1): weapon attacks and items stay.
function isSkillSpec(spec){ return !!spec&&!spec.item&&spec.key!=='attack'&&!!SKILLS[spec.key]; }
function bestOffense(u,stands,taunter){ const specs=[]; const silenced=hasS(u,'silence'),isBE=!!(u.boss||u.elite),forceUlt=isBE&&!silenced&&u._ultCooldown===0&&u.ap>=5,onCD=isBE&&u._ultCooldown>0,budget=isBE?bossSpendableAp(u):u.ap,tempo=isBE?bossTempoOf(u):null,heavyTurn=Boolean(tempo&&tempo.heavyCost!==null&&u._ultCooldown===BOSS_HEAVY_COOLDOWN); (u.weapons||[]).forEach((w,i)=>{ for(let ch=0;ch<3;ch++){ const s=getSpec(u,'attack',i,ch); if(s.ap<=budget&&!(forceUlt&&s.ap<5)&&!(onCD&&s.ap>=5))specs.push(s); } }); specs.push(...u.skills.filter(s=>{ const def=SKILLS[s]; if(silenced||!def||!(def.offensive||(def.effects&&def.effects.some(e=>e.kind==='damage')))||def.ap>budget)return false; if(forceUlt&&def.ap<5)return false; if(onCD&&def.ap>=5)return false; return true; }).map(s=>getSpec(u,s))); let best=null;
  for(const st of stands){ const sim=simAt(u,st);
    for(const spec of specs){ for(const c of rangeCells(sim,spec)){ const aff=affectedUnits(sim,spec,c.gx,c.gz);
      const en=aff.filter(t=>t.team!==u.team), al=aff.filter(t=>t.team===u.team&&t!==u);
      if(!en.length)continue; let score=-st.d*0.6-spec.ap*1.5;
      for(const t of en){ const {dmg}=computeDamage(sim,t,spec); score+=dmg+(dmg>=t.hp?70:0); }
      for(const t of al){ const {dmg}=computeDamage(sim,t,spec); score-=dmg*1.6; }
      if(taunter&&en.includes(taunter))score+=50;
      if(en.length>1)score+=8*en.length;
      if(spec.status&&en.length>0){ const newT=en.filter(t=>!hasS(t,spec.status)); const sv={curse:15,weak:15,blind:12,root:10,burn:8,poison:8,slow:8}[spec.status]||5; score+=sv*newT.length; }
      if(heavyTurn&&spec.ap===tempo.heavyCost&&spec.key!=='attack')score+=12;
      if(!best||score>best.score) best={score,st,spec,cx:c.gx,cz:c.gz}; } } }
  return best; }
function bestSupport(u,stands){ if(hasS(u,'silence'))return null; const budget=(u.boss||u.elite)?bossSpendableAp(u):u.ap; const supSpecs=u.skills.map(s=>getSpec(u,s)).filter(s=>skillHasSupport(s)&&s.ap<=budget); if(!supSpecs.length)return null;
  const allies=aliveUnits(u.team).filter(a=>a!==u); const wounded=[u,...allies].filter(a=>a.alive&&a.hp<a.maxhp*0.75);
  let best=null;
  for(const spec of supSpecs){ for(const st of stands){ const sim=simAt(u,st);
    if(spec.self&&spec.status){ const foes=aliveUnits('player').filter(f=>f.alive); const threat=foes.filter(f=>Math.abs(f.gx-sim.gx)+Math.abs(f.gz-sim.gz)<=3).length; let sc=threat*8+(u.hp<u.maxhp*0.5?15:0); if(!hasS(u,spec.status)&&sc>0){ if(!best||sc>best.score)best={score:sc,st,spec,cx:sim.gx,cz:sim.gz}; } continue; }
    if(!wounded.length)continue;
    for(const c of rangeCells(sim,spec)){ const aff=affectedUnits(sim,spec,c.gx,c.gz).filter(t=>wounded.includes(t)); if(!aff.length)continue;
      let sc=aff.length*10 - st.d*0.4 + aff.reduce((m,t)=>m+(1-t.hp/t.maxhp),0)*8;
      if(spec.cure){ const neg=aff.filter(t=>Object.keys(t.statuses).some(s=>isNegative(s)&&hasS(t,s))); if(neg.length)sc+=neg.length*6; }
      if(!best||sc>best.score) best={score:sc,spec,cx:c.gx,cz:c.gz}; } } }
  return best; }
function bestItem(u,stands){ if(u.team!=='player'||itemsForbidden())return null; if(u.ap<(1+G.itemsUsedThisTurn))return null; const allies=aliveUnits(u.team); let best=null;
  for(const id in ITEMS){ if((G.inv[id]||0)<=0)continue; const spec=itemSpec(id); if(spec.ap>u.ap)continue;
    for(const st of stands){ const sim=simAt(u,st);
      for(const c of rangeCells(sim,spec)){ const aff=affectedUnits(sim,spec,c.gx,c.gz); if(!aff.length)continue;
        let sc=0;
        if(spec.heal){ const w=aff.filter(t=>t.team===u.team&&t.alive&&t.hp<t.maxhp*0.6); if(!w.length)continue; sc=w.reduce((m,t)=>m+(1-t.hp/t.maxhp),0)*12; }
        else if(spec.apRestore){ const w=aff.filter(t=>t.team===u.team&&t.alive&&t.ap<t.maxap-1); if(!w.length)continue; sc=w.length*8+w.reduce((m,t)=>m+(t.maxap-t.ap)*0.5,0); }
        else if(spec.cure){ const w=aff.filter(t=>t.team===u.team&&t.alive&&Object.keys(t.statuses).some(s=>isNegative(s)&&hasS(t,s))); if(!w.length)continue; sc=w.length*10; }
        else if(spec.offensive){ const en=aff.filter(t=>t.team!==u.team); if(!en.length)continue; sc=en.reduce((m,t)=>m+(spec.flatDmg||0),0)*0.8; }
        if(sc>0&&(!best||sc>best.score)) best={score:sc,spec,cx:c.gx,cz:c.gz}; } } }
  return best; }
async function aiTurn(u){
  if(G.over)return;
  const foes=aliveUnits('player'); if(!foes.length){ endTurn(); return; }
  const allies=aliveUnits('foe').filter(a=>a!==u);
  const prof=u.ai||'aggressive';
  const taunter=(hasS(u,'taunt')&&u._taunter&&u._taunter.alive)?u._taunter:null;
  const {list,prev}=reachableStand(u);
  const stands=[{gx:u.gx,gz:u.gz,d:0},...list];

  // MOVEMENT: evaluate best position considering offense AND support
  const rooted=hasS(u,'root');
  const atkStands=(prof==='camper'||u.immobile||rooted)?[{gx:u.gx,gz:u.gz,d:0}]:stands;
  const best=bestOffense(u,atkStands,taunter);
  const supBefore=bestSupport(u,atkStands);
  // Healer prioritizes support position; others prioritize offense
  let moveTarget=null;
  if(prof==='healer'&&supBefore&&(!best||supBefore.score>best.score*0.5)){ moveTarget=supBefore; }
  else if(best&&best.score>0){ moveTarget=best; }
  if(moveTarget){
    // Find which stand the moveTarget came from
    const moveSt=atkStands.find(st=>{ const sim=simAt(u,st); return rangeCells(sim,moveTarget.spec).some(c=>c.gx===moveTarget.cx&&c.gz===moveTarget.cz); });
    if(moveSt&&(moveSt.gx!==u.gx||moveSt.gz!==u.gz)){ await moveAlong(u,buildPath(prev,u,moveSt.gx,moveSt.gz)); await wait(0.15); }
  } else {
    let tgt=foes[0],bd=1e9; for(const f of foes){ const d=gdist(u,f); if(d<bd){bd=d;tgt=f;} }
    if(taunter)tgt=taunter;
    if(prof==='camper'||u.immobile||rooted){ setFacing(u,tgt.gx,tgt.gz); await wait(0.2); endTurn(); return; }
    const lowHP=u.hp<u.maxhp*0.3; let pick=stands[0],bestSc=-1e9;
    for(const st of stands){ const dN=Math.abs(st.gx-tgt.gx)+Math.abs(st.gz-tgt.gz); let sc;
      if(prof==='cautious'){ sc = lowHP ? dN - st.d*0.1 : -Math.abs(dN-4)*1.2 - st.d*0.05; }
      else if(prof==='healer'){ sc = -dN*0.4 - st.d*0.05 - (allies.length?nearestDist(st,allies)*0.6:0); }
      else if(prof==='guardian'){ sc = -dN - st.d*0.05 - (allies.length?nearestDist(st,allies)*0.3:0); }
      else { sc = -dN - st.d*0.1; }
      if(sc>bestSc){ bestSc=sc; pick=st; } }
    if(pick&&(pick.gx!==u.gx||pick.gz!==u.gz)) await moveAlong(u,buildPath(prev,u,pick.gx,pick.gz));
    setFacing(u,tgt.gx,tgt.gz); await wait(0.25); endTurn(); return;
  }

  // ACTION LOOP: evaluate offense, support, and items each iteration
  let safety=0;
  const here=[{gx:u.gx,gz:u.gz,d:0}];
  while(!G.over&&u.alive&&safety++<4){
    const actBest=bestOffense(u,here,taunter);
    const supBest=bestSupport(u,here);
    const itmBest=bestItem(u,here);
    // Priority: healer prefers support; low-HP units prefer items; otherwise offense
    let pick=null;
    const isBE=!!(u.boss||u.elite),forceUlt=isBE&&!hasS(u,'silence')&&u._ultCooldown===0&&u.ap>=5;
    const utilPhase=(isBE&&!forceUlt&&!u._usedUtility&&u.ap>=2)||(prof==='cautious'&&!u._usedUtility&&u.ap>=2);
    if(forceUlt){ pick=actBest&&actBest.score>0?{type:'offense',best:actBest}:null; } // a ready ultimate is held, never traded for a lesser action
    else if(utilPhase&&supBest&&supBest.score>10&&tacticalRnd()<(isBE?0.4:0.25)){ pick={type:'support',best:supBest}; }
    else if(prof==='healer'&&supBest&&supBest.score>5){ pick={type:'support',best:supBest}; }
    else if(u.hp<u.maxhp*0.3&&itmBest&&itmBest.score>5){ pick={type:'item',best:itmBest}; }
    else if(actBest&&actBest.score>0){ pick={type:'offense',best:actBest}; }
    else if(supBest&&supBest.score>0){ pick={type:'support',best:supBest}; }
    else if(itmBest&&itmBest.score>0){ pick={type:'item',best:itmBest}; }
    if(!pick)break;
    const spec=pick.best.spec;
    if(spec.ap>u.ap)break;
    if(spec.ap>=5&&(u.boss||u.elite)&&u._ultCooldown>0)break;
    if(pick.type==='support')u._usedUtility=true;
    await executeAction(u,spec,pick.best.cx,pick.best.cz); await wait(0.2);
    if(spec.ap>=5&&(u.boss||u.elite)){u._ultCooldown=BOSS_ULTIMATE_COOLDOWN;u._castUltThisTurn=true;clearBossIntentPresentation(u);}
    if(pick.type==='offense'){ const first=!u._offensiveActedThisTurn; u._offensiveActedThisTurn=true; if(first)await furyStrike(u,taunter); }
  }
  endTurn();
}

// Fury (set 1.21.0, OD-2026-11-11-B): one free basic attack (0 AP, outside the surcharge, normal resolution), without
// moving, after the first offensive action of a boss or elite turn while it is below half its HP. The runtime decides
// and resolves it; the AI only picks the target.
function bestFuryAttack(u,taunter){ let best=null;
  (u.weapons||[]).forEach((w,i)=>{ const spec={...getSpec(u,'attack',i,0),ap:0,fury:true};
    for(const c of rangeCells(u,spec)){ const aff=affectedUnits(u,spec,c.gx,c.gz),en=aff.filter(t=>t.team!==u.team&&t.alive),al=aff.filter(t=>t.team===u.team&&t!==u); if(!en.length)continue;
      let score=0; for(const t of en){ const {dmg}=computeDamage(u,t,spec); score+=dmg+(dmg>=t.hp?70:0); } for(const t of al){ const {dmg}=computeDamage(u,t,spec); score-=dmg*1.6; }
      if(taunter&&en.includes(taunter))score+=50;
      if(score>0&&(!best||score>best.score))best={score,spec,cx:c.gx,cz:c.gz}; } });
  return best; }
async function furyStrike(u,taunter){
  if(!furyStrikeAllowed({inFury:isInFury(u),firstOffensiveActionThisTurn:true,usedThisTurn:Boolean(u._furyUsed),castUltimateThisTurn:Boolean(u._castUltThisTurn),staggered:hasS(u,'staggered'),rooted:hasS(u,'root'),silenced:hasS(u,'silence'),fightOpen:!G.over}))return false;
  const pick=bestFuryAttack(u,taunter); if(!pick)return false;
  u._furyUsed=true; logMsg(u.name+' — Furie : attaque supplémentaire.'); floatText(u,'FURIE','#ff8a5a',true);
  await executeAction(u,pick.spec,pick.cx,pick.cz); await wait(0.2); return true;
}

// ============================= CAMERA CONTROL =============================
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function killTweens(obj){ for(let i=tweens.length-1;i>=0;i--) if(tweens[i].obj===obj){ const handle=tweens[i]; tweens.splice(i,1); if(!handle.settled){ handle.settled=true; handle.onCancel&&handle.onCancel(); } } }
function focusCam(){ }
function actionCam(){ }
function restoreCam(){ return cameraDirector.restore(0.5); }
// ---- Présentation d'action dans l'arène (remplace le Combat Stage) ----
// Graded focus (2026-11-15, camera/actionFocus.ts): weapon attacks keep their
// short push-in, ordinary skills get a light push-in that eases in and out,
// elite and boss skills and the Fury strike a closer focus with a light edge
// falloff. Ultimates and boss signatures get the spotlight: the arena light
// dims, bystanders step back, letterbox and title rise and the camera drops low
// and close. Under reduced motion the camera stays on the overview; only the
// light changes. Presentation only: it reads the catalogued action and rank.
let stageVigEl=null, stageTitleEl=null;
function buildStageOverlay(){ stageVigEl=document.createElement('div'); stageVigEl.id='stagevig'; document.body.appendChild(stageVigEl);
  stageTitleEl=document.createElement('div'); stageTitleEl.id='stagetitle'; stageTitleEl.innerHTML='<b></b><small></small>'; document.body.appendChild(stageTitleEl); }
function actionFocusPlan(att,spec,targets,opts={}){
  const presentation=getSkillPresentation(spec),tuning=getActionPresentationTuning(spec);
  return resolveActionFocus({
    attack:spec.key==='attack',fury:Boolean(spec.fury),skill:isSkillSpec(spec),
    ultimate:Boolean(presentation?.ultimate),signature:tuning.tier===6,
    actorBoss:Boolean(att?.boss),actorElite:Boolean(att?.elite),
    multiTarget:(spec.radius||0)>=1&&targets.length>1,
    forceSpotlight:Boolean(opts.forceSpotlight),reduced:REDUCED_GRAPHICS,
  });
}
function unitShotPoint(u){ return u&&u.grp?{x:u.grp.position.x,y:u.grp.position.y,z:u.grp.position.z}:undefined; }
// While an action plays only its caster and its targets stay on screen: every other unit is hidden, then brought back on exit.
function stageRestoreUnit(o){
  if(!o||!o._opSnap)return;
  const snap=o._opSnap,state=getUnitVisualState(o.team,o.alive,o.downed); delete o._opSnap;
  killTweens(o.mat); killTweens(o.blob.material); o.grp.visible=state.visible&&snap.vis;
  if(!state.visible)return;
  tween(o.mat,{opacity:o.alive?snap.mat:state.bodyOpacity},0.3,easeOutCubic); tween(o.blob.material,{opacity:o.alive?snap.blob:state.shadowOpacity},0.3,easeOutCubic);
  if(!o.alive&&o.downed&&o.team==='player'&&o.mat&&o.mat.color)o.mat.color.set('#ff5a4a');
}
function stageIsolateUnits(involved){
  G._stageFaded=[];
  for(const o of G.units){ if(involved.has(o))continue; o._opSnap={mat:o.mat.opacity,blob:o.blob.material.opacity,vis:o.grp.visible}; G._stageFaded.push(o);
    if(REDUCED_GRAPHICS){ o.grp.visible=false; continue; }
    tween(o.mat,{opacity:0},0.2,easeOutCubic,()=>{ if(o._opSnap)o.grp.visible=false; }); tween(o.blob.material,{opacity:0},0.2,easeOutCubic); }
}
function stageRevealUnit(u){ if(u&&u._opSnap)stageRestoreUnit(u); }
function stageRestoreUnits(){ if(!G._stageFaded)return; for(const o of G._stageFaded)stageRestoreUnit(o); G._stageFaded=null; }
async function presentActionEnter(att,targets,spec,opts={}){
  hideActionPreview();
  const plan=actionFocusPlan(att,spec,targets,opts),kind=plan.kind;
  const target=targets.find(t=>t!==att)||targets[0]||null;
  G.spotlight={kind,level:plan.level,plan};
  stageIsolateUnits(new Set([att,...targets]));
  if(kind!=='spotlight'){
    // The light of a marked focus may change under reduced motion too; the camera only moves without it.
    if(plan.vignette!==null){ killTweens(gradePass.uniforms.vig); tween(gradePass.uniforms.vig,{value:plan.vignette},plan.releaseSeconds+0.1,easeInOut); }
    if(plan.arenaDim!==null&&G.arena)G.arena.setDim(plan.arenaDim,plan.releaseSeconds+0.1);
    if(!plan.moveCamera){ await wait(plan.releaseSeconds); return; }
    // The ease may outlast the release: the action plays on while the camera settles, so the turn is not longer.
    const move=cameraDirector.frame(kind,unitShotPoint(att),unitShotPoint(target),plan.enterSeconds,plan.ease);
    await (plan.releaseSeconds<plan.enterSeconds?Promise.race([move,wait(plan.releaseSeconds)]):move);
    return;
  }
  const feel=resolveCombatFeel({motionPreset:getActionMotionPreset(spec),visualTier:getActionVisualTier(spec),boss:Boolean(att.boss&&spec.offensive),reducedGraphics:REDUCED_GRAPHICS});
  if(!stageTitleEl)buildStageOverlay();
  if(selRing)selRing.visible=false; if(faceArrow)faceArrow.visible=false;
  killTweens(Grade.uniforms.vig); tween(Grade.uniforms.vig,{value:COMBAT_PRESENTATION.grade.spotlightVignette},0.42,easeInOut);
  if(G.arena)G.arena.setDim(0.42,0.45);
  const etgt=targets.find(t=>t!==att&&t.team!==att.team);
  stageTitleEl.querySelector('b').textContent=spec.name||'Action';
  stageTitleEl.querySelector('small').textContent=att.name+(etgt?'  \u2192  '+etgt.name:'');
  stageVigEl.classList.add('on'); stageTitleEl.classList.add('on'); dom.ui.classList.add('staging');
  // Reduced motion keeps the overview: the overlay and the dimmed light carry the spotlight, on the same beat.
  await Promise.all([wait(feel.stageLeadIn||0.3),!REDUCED_GRAPHICS&&plan.moveCamera&&choreographyOf(spec.key)?.wide?cameraDirector.frame('action',unitShotPoint(att),unitShotPoint(target),plan.enterSeconds):plan.moveCamera?cameraDirector.frame('spotlight',unitShotPoint(att),unitShotPoint(target),plan.enterSeconds):wait(plan.releaseSeconds)]);
}
async function presentActionExit(){
  const active=G.spotlight; if(!active)return;
  if(active.hold)await Promise.race([active.hold,wait(3)]);
  G.spotlight=null; stageRestoreUnits();
  const plan=active.plan||null,exitSeconds=plan?plan.exitSeconds:(active.kind==='spotlight'?0.6:0.45);
  if(active.kind==='spotlight'){
    killTweens(Grade.uniforms.vig); tween(Grade.uniforms.vig,{value:COMBAT_PRESENTATION.grade.vignette},0.5,easeInOut);
    if(G.arena)G.arena.setDim(1,0.5);
    if(stageVigEl)stageVigEl.classList.remove('on'); if(stageTitleEl)stageTitleEl.classList.remove('on'); if(dom.ui)dom.ui.classList.remove('staging');
  } else {
    if(plan&&plan.vignette!==null){ killTweens(gradePass.uniforms.vig); tween(gradePass.uniforms.vig,{value:COMBAT_PRESENTATION.grade.vignette},exitSeconds,easeInOut); }
    if(plan&&plan.arenaDim!==null&&G.arena)G.arena.setDim(1,exitSeconds);
  }
  // A camera that never left the overview (reduced motion) holds the same beat without moving.
  if(cameraDirector.atRest){ await wait(exitSeconds); return; }
  await cameraDirector.restore(exitSeconds,plan?plan.ease:'cubic');
}
function rotateCam(){ }

// ============================= INPUT =============================
const ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
function pickCell(ev){ ndc.x=(ev.clientX/innerWidth)*2-1; ndc.y=-(ev.clientY/innerHeight)*2+1; ray.setFromCamera(ndc,camera);
  const hits=ray.intersectObjects(G.tilesMesh,false); if(!hits.length)return null; const m=hits[0].object; return cellAt(m.userData.gx,m.userData.gz); }
function pickUnit(ev){ const c=pickCell(ev); return (c&&c.occupant&&c.occupant.alive)?c.occupant:null; }

// Move preview (presentation only): the hovered reachable cell shows the exact path the move will take, from the same
// reach map and buildPath as moveAlong, so the angle of arrival reads before committing. Nothing is resolved here.
function previewMovePath(c){
  const key=c?cellKey(c.gx,c.gz):'none'; if(G._movePreviewKey===key)return; G._movePreviewKey=key;
  drawReach(); if(!c||!G.reach||!G.active||hoverState(c)!=='move')return;
  const path=buildPath(G.reach.prev,G.active,c.gx,c.gz);
  path.forEach(([gx,gz],index)=>{ const last=index===path.length-1; addHL(gx,gz,last?0xfff1c2:0xffdf8a,COMBAT_PRESENTATION.arena.moveTileOpacity,last?'hover':'path'); });
}
function drawReach(){ clearHL(); const keys=new Set(G.reach.list.map(t=>cellKey(t.gx,t.gz))); addInvalidTiles(keys,true); for(const t of G.reach.list){ if(t.gx===G.active.gx&&t.gz===G.active.gz)continue; addHL(t.gx,t.gz,CFG.COL.move,COMBAT_PRESENTATION.arena.moveTileOpacity,'move'); } }
function enterMove(){ if(G.movedThisTurn||G.busy)return; if(G.active.immobile){ toast('Immobile — deplacement impossible'); combatCue('refused'); return; } if(hasS(G.active,'root')){ toast('Entravé — déplacement impossible'); combatCue('refused'); return; } combatCue('confirm'); G.mode='move'; G.reach=reachableStand(G.active); G._movePreviewKey=null; unitFocus.focusMove(G.units,G.active); closeMenus(true); drawReach(); setHint('Déplacement — choisissez une case'); focusBattlefield('move',G.active); }
function drawRange(){ hideActionPreview(); clearHL(); const sp=G.pending.spec,keys=new Set(G.pending.centers.map(c=>cellKey(c.gx,c.gz))); addInvalidTiles(keys,false); const helpful=Boolean(sp.heal||sp.support||sp.revive||sp.cure); const rangeCol=helpful?0x6aff7a:0xff6a5a; const maxR=sp.range[1]||0; const ux=G.active.size>1?bossCenterGX(G.active):G.active.gx, uz=G.active.size>1?bossCenterGZ(G.active):G.active.gz; for(const c of G.pending.centers){ const md=Math.abs(c.gx-ux)+Math.abs(c.gz-uz); if(maxR>0&&md===maxR){ addHL(c.gx,c.gz,0xffd84a,COMBAT_PRESENTATION.arena.rangeTileOpacity,'range_max'); } else { addHL(c.gx,c.gz,rangeCol,COMBAT_PRESENTATION.arena.rangeTileOpacity,'range'); } }
  for(const c of G.pending.centers){ const occ=cellAt(c.gx,c.gz)?.occupant; if(!occ||!occ.alive||!G.active)continue; const isAlly=occ.team===G.active.team; if(helpful&&!isAlly)continue; if(!helpful&&isAlly)continue;
    const tk=helpful?'target_ally':'target',tc=helpful?0x7edf7a:CFG.COL.foe; addHL(c.gx,c.gz,tc,COMBAT_PRESENTATION.arena.targetTileOpacity,tk);
    const sc=occ.size>1?occ.size:1,cgx=occ.size>1?bossCenterGX(occ):c.gx,cgz=occ.size>1?bossCenterGZ(occ):c.gz; addRingHL(c.gx,c.gz,tc,COMBAT_PRESENTATION.arena.targetTileOpacity+.22,sc,cgx,cgz); } }
function previewAt(cx,cz){ drawRange(); const sp=G.pending.spec,hoverCell=cellAt(cx,cz),hoverOcc=hoverCell&&hoverCell.occupant,helpful=Boolean(sp.heal||sp.support||sp.revive||sp.cure),hoverEnemy=hoverOcc&&G.active&&hoverOcc.team!==G.active.team,hoverAlly=hoverOcc&&G.active&&hoverOcc.team===G.active.team&&helpful; addHL(cx,cz,hoverEnemy?CFG.COL.foe:(hoverAlly?0x7edf7a:0xf7edcf),COMBAT_PRESENTATION.arena.hoverTileOpacity,hoverEnemy?'target':(hoverAlly?'target_ally':'hover')); if(hoverEnemy)addRingHL(cx,cz,CFG.COL.foe,COMBAT_PRESENTATION.arena.targetTileOpacity+.22); if(hoverAlly)addRingHL(cx,cz,0x7edf7a,COMBAT_PRESENTATION.arena.targetTileOpacity+.22);
  const targets=affectedUnits(G.active,sp,cx,cz); unitFocus.preview(targets); showActionPreview(G.active,sp,targets,cx,cz);
  for(const [gx,gz] of aoeCells(G.active,sp,cx,cz)){ const occ=cellAt(gx,gz)?.occupant; const aoeCol=helpful?0x6aff7a:0xff6a5a; let col=sp.type==='move'?CFG.COL.move:aoeCol,op=COMBAT_PRESENTATION.arena.rangeTileOpacity,kind='aoe';
    if(occ&&G.active&&occ===G.active&&sp.offensive&&!sp.allowSelfDamage){ addHL(gx,gz,0xf7edcf,COMBAT_PRESENTATION.arena.rangeTileOpacity*.72,'range'); continue; }
    if(occ&&occ.alive){ const isAlly=occ.team===G.active.team; if(helpful&&isAlly){ col=0x7edf7a; op=COMBAT_PRESENTATION.arena.targetTileOpacity; kind='target_ally'; } else if(!helpful&&!isAlly){ col=CFG.COL.foe; op=COMBAT_PRESENTATION.arena.targetTileOpacity; kind='target'; } else if(!helpful&&isAlly&&!zoneSparesAllies(G.active,sp)){ col=0xff9a52; op=COMBAT_PRESENTATION.arena.rangeTileOpacity*.8; kind='aoe'; } else { col=aoeCol; op=COMBAT_PRESENTATION.arena.rangeTileOpacity; kind='aoe'; } }
    else if(sp.revive){ const ko=G.units.find(x=>!x.alive&&x.downed&&x.gx===gx&&x.gz===gz); if(ko){col=0x7edf7a;op=COMBAT_PRESENTATION.arena.targetTileOpacity;kind='target_ally';} }
    addHL(gx,gz,col,op,kind); if(occ&&occ.alive&&G.active&&occ.team!==G.active.team&&!helpful)addRingHL(gx,gz,CFG.COL.foe,COMBAT_PRESENTATION.arena.targetTileOpacity+.18); if(occ&&occ.alive&&G.active&&occ.team===G.active.team&&helpful)addRingHL(gx,gz,0x7edf7a,COMBAT_PRESENTATION.arena.targetTileOpacity+.18); } }
function enterTarget(spec){ if(G.busy)return;
  if(spec.ap>G.active.ap){ toast('PA insuffisants'); combatCue('refused'); return; }
  const centers=rangeCells(G.active,spec); if(!centers.length){ toast('Aucune cible à portée'); combatCue('refused'); return; }
  combatCue('confirm'); G.mode='target'; G._targetPreviewKey=null; G.pending={spec,centers,keys:new Set(centers.map(c=>c.gx+','+c.gz))}; closeMenus(true);
  const validTargets=[...new Set(centers.flatMap(c=>affectedUnits(G.active,spec,c.gx,c.gz)))];
  unitFocus.focus(G.units,G.active,validTargets);
  if(spec.self) previewAt(G.active.gx,G.active.gz); else drawRange();
  setHint((spec.self?'Action':(spec.type==='move'?'Déplacement':'Ciblage'))+' — '+spec.name); focusBattlefield(selectedCombatAction(G.mode,spec.key),spec.self?G.active:centers[0],spec.wi); }
function cancelToMenu(){ if(G.busy)return;
  if(G.mode==='menu'&&!dom.skillmenu.classList.contains('hidden')){ closeSubmenu(); return; }
  if(G.mode==='move'||G.mode==='target'){ combatCue('back'); restoreUnitFocus(); hideActionPreview(); G._targetPreviewKey=null; G.pending=null; clearHL(); G.mode='menu'; openActionMenu(); setHint(G.active.name+' — à vous de jouer'); restoreBattlefieldFocus(); } }

async function doExecute(spec,cx,cz){ await executeAction(G.active,spec,cx,cz); afterSub(); }
function afterSub(){ restoreUnitFocus(); hideActionPreview(); G._targetPreviewKey=null; if(G.over)return; G.mode='menu'; selectUnit(G.active); openActionMenu();
  const u=G.active;
  const nextAtkCost=G.basicAttacksThisTurn+1;
  const canAct = (u.ap>=nextAtkCost) || u.skills.some(s=>getSpec(u,s).ap<=u.ap) || (!itemsForbidden() && u.ap>=(G.itemsUsedThisTurn+1) && invCount()>0);
  if(!canAct && G.movedThisTurn) setHint('Tour terminé — Entrée pour attendre'); else setHint(u.name+' — choisissez une action'); restoreBattlefieldFocus(); }
function undoMove(){ if(G.busy||!G.movedThisTurn||G.movedBeforeAct||G.startGX==null)return;
  const returnFocus=keyboardInput&&(dom.menu.contains(document.activeElement)||document.activeElement===renderer.domElement);
  combatCue('back'); restoreUnitFocus(); const u=G.active; placeUnit(u,G.startGX,G.startGZ,true); G.movedThisTurn=false; clearHL(); G.mode='menu'; selectUnit(u); openActionMenu(); setHint(u.name+' — déplacement annulé');
  if(returnFocus&&(document.activeElement===document.body||document.activeElement===renderer.domElement)){
    const button=dom.menu.querySelector('button[data-a="move"]:not(:disabled)')||dom.menu.querySelector('button:not(:disabled)'); button?.focus({preventScroll:true});
  } }

function transientInspect(u){ if(!u)return; const key=u.campaignId||u.id||u.name; if(statsPanelKey!==key){statsPanelKey=key;statsPanelExpanded=false;} G.selected=u; renderPanel(u); }
function restoreInspection(){ const fallback=(G.pinnedUnit&&G.pinnedUnit.alive?G.pinnedUnit:G.active); if(fallback)transientInspect(fallback); }
// Input cursor/focus are transient presentation state, outside G and versioned saves.
let keyboardInput=false,keyboardCell=null,battlefieldReturnAction=null,turnReturnFocus=false;
function focusBattlefield(action,cell,weaponIndex){
  if(!keyboardInput)return;
  battlefieldReturnAction={action,weaponIndex}; keyboardCell={gx:cell.gx,gz:cell.gz};
  renderer.domElement.focus({preventScroll:true}); updateBattlefieldCursor();
}
function restoreBattlefieldFocus(){
  if(!keyboardInput||!battlefieldReturnAction)return;
  const {action,weaponIndex}=battlefieldReturnAction; battlefieldReturnAction=null;
  // A player who left the canvas during an action keeps their new focus owner.
  if(document.activeElement!==renderer.domElement&&document.activeElement!==document.body)return;
  const button=[...dom.menu.querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.a===action&&(weaponIndex==null||b.dataset.wi===String(weaponIndex)))||dom.menu.querySelector('button:not(:disabled)');
  button?.focus({preventScroll:true});
}
/** Keyboard or controller deployment (OD-2026-11-05-A): the chosen unit waits for a cell, then focus returns to the roster. Focus only. */
function focusDeploymentField(){ if(!keyboardInput||G.mode!=='deploy')return; const free=(G.deployZone||[]).find(z=>!z.occupant)||(G.deployZone||[])[0]; if(free)focusBattlefield('deploy',free); }
function restoreDeploymentFocus(toSelected=false){
  if(!keyboardInput||G.mode!=='deploy'||document.activeElement!==renderer.domElement)return;
  battlefieldReturnAction=null;
  const units=[...dom.menu.querySelectorAll('button[data-unit]:not(:disabled)')],placed=deployedIds();
  const selected=units.find(b=>b.dataset.unit===G.selectedDeployId),next=units.find(b=>!placed.has(b.dataset.unit));
  const start=dom.menu.querySelector('button[data-d="start"]:not(:disabled)');
  const target=toSelected?selected:(G.deployedUnits.length<playerDeployLimit()&&next)||start;
  (target||next||dom.menu.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
}
function updateBattlefieldCursor(){
  if(G.busy||G.over||G.stage)return;
  const c=cellAt(keyboardCell.gx,keyboardCell.gz); if(!c)return;
  hoverBattlefieldCell(c);
  const occupant=c.occupant,selfTarget=G.mode==='target'&&G.pending?.spec.self;
  const legal=G.mode==='move'?(c.gx!==G.active.gx||c.gz!==G.active.gz)&&G.reach?.list.some(t=>t.gx===c.gx&&t.gz===c.gz):G.mode==='target'?(selfTarget||G.pending?.keys.has(c.gx+','+c.gz)):G.mode==='deploy'?inZone(c.gx,c.gz)&&(!occupant||occupant.team==='player'):null;
  byId('combat-cell-status').textContent='Case '+(c.gx+1)+', '+(c.gz+1)+(occupant?' — '+occupant.name+' — '+occupant.hp+' / '+occupant.maxhp+' PV':' — vide')+(selfTarget?' — action sur '+G.active.name:legal===null?'':legal?' — disponible':' — indisponible');
  renderer.domElement.dataset.cursorGx=String(c.gx); renderer.domElement.dataset.cursorGz=String(c.gz);
}
function hoverBattlefieldCell(c){ const hoveredUnit=(c&&c.occupant&&c.occupant.alive)?c.occupant:null; G.hover=c; G.hoverUnit=hoveredUnit; if(c)moveCursor(c.gx,c.gz); else if(cursorMesh)cursorMesh.visible=false;
  if(G.mode==='move'||G.mode==='target')unitFocus.hover(hoveredUnit);
  if(G.mode==='move')previewMovePath(c);
  if(G.mode==='target'){ const sp=G.pending.spec; const targetCell=hoveredUnit?.cell?.()||c,previewKey=sp.key+':'+(targetCell?targetCell.gx+','+targetCell.gz:'none'); if(G._targetPreviewKey===previewKey)return; G._targetPreviewKey=previewKey; if(sp.self)previewAt(G.active.gx,G.active.gz); else if(targetCell&&G.pending.keys.has(targetCell.gx+','+targetCell.gz)){ previewAt(targetCell.gx,targetCell.gz); const target=affectedUnits(G.active,sp,targetCell.gx,targetCell.gz)[0]||hoveredUnit; if(target)transientInspect(target); } else { unitFocus.preview([]); drawRange(); restoreInspection(); } }
  else if((G.mode==='menu'||G.mode==='idle')&&hoveredUnit)transientInspect(hoveredUnit);
  else if((G.mode==='menu'||G.mode==='idle')&&c?.occupant?.alive)transientInspect(c.occupant);
  else if(G.mode==='menu'||G.mode==='idle')restoreInspection(); }
function onPointerMove(ev){ if(G.busy||G.over)return; const c=pickCell(ev); if(c)keyboardCell={gx:c.gx,gz:c.gz}; hoverBattlefieldCell(c); }
async function onClick(ev){ if(G.over)return; if(ev.button!==0){ cancelToMenu(); return; } if(G.busy)return; await activateBattlefieldCell(pickCell(ev)); }
function announceBattlefieldRejection(action,c,reason='choisissez une case disponible'){
  combatCue('refused');
  setHint(action+' refusé — '+reason);
  const status=byId('combat-cell-status');
  if(status)status.textContent=(c?'Case '+(c.gx+1)+', '+(c.gz+1)+' — ':'')+action+' refusé — '+reason;
}
// Operator decision 2026-11-11 (D9): zones, moves, self actions and the empty-cell move of a strike or retreat stay
// valid on an empty cell; any other action needs a unit it would affect.
function actionLacksTarget(u,spec,cx,cz){ return !spec.self&&!spec.dest&&spec.type!=='move'&&!((spec.radius||0)>=1||spec.shape)&&!allowsEmptyTileHybridTarget(spec)&&affectedUnits(u,spec,cx,cz).length===0; }
async function activateBattlefieldCell(c){ if(G.over||G.busy||G.stage)return;
  if(G.mode==='deploy'){ if(c&&inZone(c.gx,c.gz)){
    const wasPlaced=c.occupant?.team==='player',beforeIds=deployedIds();
    if(c.occupant&&c.occupant.team==='player'){
      const occupant=c.occupant,occupantId=occupant.campaignId||occupant.name;
      if(G.selectedDeployId&&G.selectedDeployId!==occupantId){ removeUnit(occupant); const nu=deployUnit(c.gx,c.gz); if(nu)selectUnit(nu); }
      else { G.selectedDeployId=occupantId; removeUnit(occupant); const def=deployDefById(occupantId); if(def)selectUnitData(def); }
    } else if(!c.occupant&&G.selectedDeployId){ const nu=deployUnit(c.gx,c.gz); if(nu)selectUnit(nu); }
    if(wasPlaced||deployedIds().size!==beforeIds.size)combatCue(wasPlaced&&!c.occupant?'back':'confirm');
    drawDeployZone(); openDeployMenu(); setHint(G.deployedUnits.length+' / '+playerDeployLimit()+' unités placées');
    if(wasPlaced||deployedIds().size!==beforeIds.size||c.occupant?.team==='player')restoreDeploymentFocus();
  } return; }
  if(G.mode==='move'){ if(c&&(c.gx!==G.active.gx||c.gz!==G.active.gz)&&G.reach.list.some(t=>t.gx===c.gx&&t.gz===c.gz)){ G.movedThisTurn=true; await moveAlong(G.active,buildPath(G.reach.prev,G.active,c.gx,c.gz)); afterSub(); } else announceBattlefieldRejection('Déplacement',c); return; }
  if(G.mode==='target'){ const sp=G.pending.spec; if(sp.self){ await doExecute(sp,G.active.gx,G.active.gz); return; } if(c&&G.pending.keys.has(c.gx+','+c.gz)){ if(actionLacksTarget(G.active,sp,c.gx,c.gz)){ announceBattlefieldRejection('Ciblage',c,'aucune cible sur cette case'); return; } await doExecute(sp,c.gx,c.gz); } else announceBattlefieldRejection('Ciblage',c); return; }
  if((G.mode==='menu'||G.mode==='idle')&&c&&c.occupant){ if(G.selected!==c.occupant)combatCue('navigate'); G.pinnedUnit=c.occupant.alive?c.occupant:null; selectUnit(c.occupant); }
}

function bindInput(){ const el=renderer.domElement;
  el.id='combat-battlefield'; el.tabIndex=0; el.setAttribute('role','group'); el.setAttribute('aria-label','Champ de bataille'); el.setAttribute('aria-describedby','combat-keyboard-help combat-cell-status');
  el.addEventListener('focus',()=>{ if(!keyboardCell)keyboardCell={gx:G.active?.gx??0,gz:G.active?.gz??0}; updateBattlefieldCursor(); });
  addEventListener('pointerdown',()=>{keyboardInput=false;},true);
  el.addEventListener('pointermove',onPointerMove);
  el.addEventListener('pointerdown',onClick);
  el.addEventListener('contextmenu',e=>{ e.preventDefault(); cancelToMenu(); });
  addEventListener('wheel',e=>{if(shouldPreventCombatWheel(e))e.preventDefault();},{passive:false});
  addEventListener('keydown',e=>{ keyboardInput=true; const tutorialCard=openTutorialCard(); if(tutorialCard){ if(e.key==='Escape'){ e.preventDefault(); if(tutorialCard===dom.tutorial)closeTutorial(); else closeBossTutorial(); } return; } if(!shouldHandleCombatShortcut(e))return; const k=e.key.toLowerCase();
    if(document.activeElement===el&&(e.key.startsWith('Arrow')||k==='enter'||k===' ')){ e.preventDefault(); if((e.repeat&&(k==='enter'||k===' '))||G.busy||G.over||G.spotlight)return; if(e.key.startsWith('Arrow')){ keyboardCell=nextCombatCursor(keyboardCell||{gx:0,gz:0},e.key,CFG.W,CFG.D); updateBattlefieldCursor(); } else { void activateBattlefieldCell(cellAt(keyboardCell?.gx??0,keyboardCell?.gz??0)); } return; }
    if(k==='escape'&&G.mode==='deploy'&&document.activeElement===el){ e.preventDefault(); restoreDeploymentFocus(true); }
    else if(k==='escape'){ if(G.mode==='move'||G.mode==='target')e.preventDefault(); cancelToMenu(); }
    else if(k==='enter'&&G.mode==='menu'&&!G.busy)endTurn();
    else if(k==='m'&&G.mode==='menu')enterMove();
    else if(k==='u'&&G.mode==='menu')undoMove();
    else if(k==='a'&&G.mode==='menu')openElanMenu(0);
  });
}

// ============================= UI (HUD) =============================
const ROLE={knight:'Guerrier',cleric:'Mage Blanc',mage:'Mage Noir',archer:'Archer',brigand:'Brigand',brute:'Brute',darkmage:'Mage Noir'};
const ESC_MAP={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
function escHTML(v){ return String(v==null?'':v).replace(/[&<>"']/g,ch=>ESC_MAP[ch]); }
function setHint(t){ const text=tr(String(t||'')),parts=text.split(/\s+[—–·]\s+/); if(parts.length>1){ const lead=parts.shift(); dom.hint.innerHTML='<span class="hint__lead">'+escHTML(lead)+'</span><span class="hint__sep">—</span><span class="hint__copy">'+escHTML(parts.join(' — '))+'</span>'; } else dom.hint.innerHTML='<span class="hint__copy">'+escHTML(text)+'</span>'; }
function toast(t){ setHint('⚠ '+t); }
// ---- Objective (compact / collapsible) ----
function renderObjective(){ if(!dom.objective)return; dom.objective.classList.remove('hidden');
  const foes=G.units.filter(u=>u.team==='foe'),foeAlive=aliveUnits('foe').length,foeDone=Math.max(0,foes.length-foeAlive),deploying=G.mode==='deploy'||!G.round;
  const playerAlive=aliveUnits('player').length,playerTotal=G.deployedUnits.length||G.units.filter(u=>u.team==='player').length||playerDeployLimit();
  const squadLabel=deploying?'Unités placées':'Escouade debout',squadValue=deploying?(G.deployedUnits.length+' / '+playerDeployLimit()):(playerAlive+' / '+playerTotal),roundLimit=COMBAT_CHALLENGE&&COMBAT_CHALLENGE.kind==='max_rounds'?COMBAT_CHALLENGE.limit:0,roundLabel=deploying?'Déploiement':'Manche '+G.round+(roundLimit?' / '+roundLimit:'')+(CAMPAIGN_MODE&&COMBAT_WAVES>1?' · Vague '+G.wave+' / '+COMBAT_WAVES:'')+(CAMPAIGN_MODE&&COMBAT_PHASES.length?' · Phase '+G.phase+' / '+(COMBAT_PHASES.length+1):'');
  const wasOpen=dom.objective.querySelector('details')?.open;
  dom.objective.innerHTML=renderCombatObjective({title:COMBAT_LABEL||'Combat tactique',condition:COMBAT_OBJECTIVE,challenge:COMBAT_CHALLENGE?{condition:COMBAT_CHALLENGE.condition,prime:COMBAT_CHALLENGE.prime}:undefined,round:roundLabel,foesDone:foeDone,foesTotal:foes.length,squadLabel,squadValue,expanded:wasOpen??deploying}); }
// ---- Settings (gear) : purely visual toggles, no rules touched ----
function applyGraphics(){ REDUCED_GRAPHICS=prefersReducedMotion(REQUESTED_REDUCED_GRAPHICS); fxEngine.reduced=REDUCED_GRAPHICS; settleReducedCastMotion(); cameraDirector.sway=REDUCED_GRAPHICS?0:1; document.body.classList.toggle('reduced-graphics',REDUCED_GRAPHICS); if(typeof bloom!=='undefined'&&bloom)bloom.enabled=!REDUCED_GRAPHICS; if(typeof tiltPass!=='undefined'&&tiltPass)tiltPass.enabled=!REDUCED_GRAPHICS; }
function renderSettings(){ if(!dom.settings)return;
  dom.settings.innerHTML='<div class="settings__ttl">Réglages</div>'+
    // OD-2026-11-05-B: in the campaign, sound and motion live in the game's single settings menu.
    (CAMPAIGN_MODE?'<button class="settings__row" type="button" data-s="settings" role="menuitem"><span>Son, affichage et commandes</span><i class="settings__hint">⚙</i></button>'
      :'<button class="settings__row" type="button" data-s="fxhd" role="menuitemcheckbox" aria-checked="'+(!REQUESTED_REDUCED_GRAPHICS)+'"><span>Effets HD</span><i class="settings__sw'+(!REQUESTED_REDUCED_GRAPHICS?' on':'')+'"></i></button>')+
    '<button class="settings__row" type="button" data-s="help" role="menuitem"><span>Aide et commandes</span><i class="settings__hint">?</i></button>'+
    // OD-2026-11-11-E (final audit B9): leave a fight as a defeat, after a second, explicit confirmation.
    (CAMPAIGN_MODE&&!G.over?(abandonArmed
      ?'<button class="settings__row settings__row--danger" type="button" data-s="abandon-confirm" role="menuitem"><span>Confirmer : abandonner (la dernière sauvegarde sera rechargée)</span><i class="settings__hint">!</i></button>'
      :'<button class="settings__row" type="button" data-s="abandon" role="menuitem"><span>Abandonner le combat</span><i class="settings__hint">⚑</i></button>'):'');
  dom.settings.querySelector('[data-s="fxhd"]')?.addEventListener('click',()=>{ REQUESTED_REDUCED_GRAPHICS=!REQUESTED_REDUCED_GRAPHICS; applyGraphics(); renderSettings(); });
  dom.settings.querySelector('[data-s="settings"]')?.addEventListener('click',()=>{ toggleSettings(false); dom.settingsBtn?.focus({preventScroll:true}); combatAudio.settings(); });
  dom.settings.querySelector('[data-s="help"]').onclick=()=>{ const d=dom.help&&dom.help.querySelector('details'); if(d)d.open=true; toggleSettings(false); };
  dom.settings.querySelector('[data-s="abandon"]')?.addEventListener('click',()=>{ abandonArmed=true; renderSettings(); dom.settings.querySelector('[data-s="abandon-confirm"]')?.focus({preventScroll:true}); });
  dom.settings.querySelector('[data-s="abandon-confirm"]')?.addEventListener('click',abandonCombat);
}
var abandonArmed=false; // var: renderSettings may run before this line during start-up
/** Abandoning ends the fight as a defeat: the defeat screen then reloads the last save of this chronicle. */
function abandonCombat(){ abandonArmed=false; toggleSettings(false); if(G.over||G.busy)return; logMsg('La compagnie abandonne le combat.'); endGame(false); }
function toggleSettings(show){ if(!dom.settings)return; const open=(show==null)?dom.settings.classList.contains('hidden'):show;
  if(open){ renderSettings(); dom.settings.classList.remove('hidden'); } else { dom.settings.classList.add('hidden'); abandonArmed=false; }
  if(dom.settingsBtn)dom.settingsBtn.classList.toggle('is-open',open); }
function initLogPanel(){ if(!dom.log||dom.log.dataset.ready)return; dom.log.innerHTML='<button type="button" class="log-toggle" aria-expanded="false"><span>Journal</span><b>0</b></button><div class="log-body"></div>'; dom.log.dataset.ready='1'; dom.log.classList.add('is-collapsed'); dom.log.classList.remove('is-open','hidden'); const button=dom.log.querySelector('.log-toggle'); if(button)button.onclick=()=>toggleLogPanel(); }
function toggleLogPanel(show){ if(!dom.log)return; initLogPanel(); const open=show==null?dom.log.classList.contains('is-collapsed'):show; dom.log.classList.toggle('is-collapsed',!open); dom.log.classList.toggle('is-open',open); const button=dom.log.querySelector('.log-toggle'); if(button)button.setAttribute('aria-expanded',open?'true':'false'); }
function initHud(){ if(dom.settingsBtn)dom.settingsBtn.onclick=()=>toggleSettings();
  addEventListener('pointerdown',(e)=>{ if(dom.settings&&!dom.settings.classList.contains('hidden')&&!dom.settings.contains(e.target)&&e.target!==dom.settingsBtn)toggleSettings(false); },true);
  initLogPanel(); renderObjective(); }
function logMsg(t){ initLogPanel(); const body=dom.log.querySelector('.log-body')||dom.log,d=document.createElement('div'); d.className='l'; d.textContent=t; body.appendChild(d); while(body.children.length>7)body.removeChild(body.firstChild); const count=dom.log.querySelector('.log-toggle b'); if(count)count.textContent=body.children.length; dom.log.classList.remove('hidden'); }
let statsPanelKey=null, statsPanelExpanded=false;
function selectUnit(u){ const key=u.campaignId||u.id||u.name; if(statsPanelKey!==key){statsPanelKey=key;statsPanelExpanded=false;} G.selected=u; if(G.mode==='deploy')renderDefinitionPanel(u,true); else renderPanel(u); }
function refreshPanel(u){ if(u&&u===G.selected)renderPanel(u); }
function renderStatusPanelTags(u){
  const existing=dom.panel.querySelector('.status-row');
  const statuses=getVisibleStatusIndicators(u.statuses,{exhausted:isExhausted(u),fury:isInFury(u),maxVisible:Number.POSITIVE_INFINITY}).visible;
  const markup=renderCombatStatuses(statuses,u.alive);
  if(existing)existing.outerHTML=markup;
  else if(markup)dom.panel.querySelector('.du-vitals')?.insertAdjacentHTML('afterend',markup);
}
function statBarsHTML(u){ const ST=[['⚔','FOR',Math.round(effSTR(u))],['✦','MAG',Math.round(effMAG(u))],['◈','END',Math.round(effEND(u))],['◎','DEX',Math.round(effDEX(u))],['✧','CHA',Math.round(effCHA(u))],['◆','DÉPL',u.mov]];
  let h='<div class="du-stats">'; for(const [ico,k,v] of ST)h+='<div class="du-stat"><i>'+ico+'</i><span>'+k+'</span><b>'+v+'</b></div>'; return h+'</div>'; }
function statsDetailsHTML(u){ return '<button type="button" class="stats-toggle" aria-expanded="'+(statsPanelExpanded?'true':'false')+'"><span>'+(statsPanelExpanded?'Masquer':'Afficher')+' stats</span><b>'+(statsPanelExpanded?'−':'+')+'</b></button>'+(statsPanelExpanded?statBarsHTML(u):''); }
function bindStatsToggle(u){ const button=dom.panel.querySelector('.stats-toggle'); if(!button)return; button.onclick=()=>{statsPanelExpanded=!statsPanelExpanded;renderPanel(u);}; }
function renderPanel(u){ const restoreStatsFocus=dom.panel.querySelector('.stats-toggle')===document.activeElement;
  dom.panel.classList.remove('hidden'); dom.panel.dataset.team=u.team;
  const wt=u.weapons&&u.weapons[0]&&u.weapons[0].weaponType?INNATE_GIFTS_BY_WEAPON[u.weapons[0].weaponType]:null;
  dom.panel.innerHTML=renderCombatUnitCard({name:u.name,className:u.className,team:u.team,portrait:u.portrait,hp:u.hp,maxhp:u.maxhp,ap:u.ap,maxap:u.maxap,alive:u.alive,aptitude:wt,statuses:getVisibleStatusIndicators(u.statuses,{exhausted:isExhausted(u),fury:isInFury(u),maxVisible:Number.POSITIVE_INFINITY}).visible},statsDetailsHTML(u));
  bindStatsToggle(u); renderStatusPanelTags(u);
  if(restoreStatsFocus)dom.panel.querySelector('.stats-toggle')?.focus(); }
function refreshTurnbar(){ dom.turnbar.classList.remove('hidden'); renderObjective(); const order=G.order.length?G.order:G.units;
  const step=G.order.length&&G.turnIdx>=0?(G.turnIdx+1)+' / '+G.order.length:'Préparation';
  const ordered=G.order.length&&G.turnIdx>=0?order.slice(G.turnIdx).concat(order.slice(0,G.turnIdx)):order;
  dom.turnbar.innerHTML=renderCombatTurnOrder(ordered.map(u=>({name:u.name,team:u.team,portrait:u.portrait,alive:u.alive,active:u===G.active})),G.round||1,step); }
function syncActionDockState(){ const selected=selectedCombatAction(G.mode,G.pending?.spec?.key,dom.skillmenu.dataset.kind);
  dom.menu.querySelectorAll('.ico').forEach(button=>{ const active=button.dataset.a===selected; button.classList.toggle('is-selected',active); button.classList.toggle('is-locked',(G.mode==='move'||G.mode==='target')&&!active); button.setAttribute('aria-pressed',active?'true':'false'); }); }
function closeMenus(retainDock=false){ if(!retainDock)dom.menu.classList.add('hidden'); dom.skillmenu.classList.add('hidden'); dom.skillmenu.dataset.kind=''; syncActionDockState(); }
/** Keyboard or controller (OD-2026-11-05-A): an opened submenu takes focus on its first enabled row; Retour and Escape bring it back. */
function focusSubmenu(){ if(keyboardInput)dom.skillmenu.querySelector('button:not(:disabled)')?.focus({preventScroll:true}); }
function closeSubmenu(){ if(!dom.skillmenu.classList.contains('hidden'))combatCue('back'); const action=dom.skillmenu.dataset.kind,hadFocus=dom.skillmenu.contains(document.activeElement); dom.skillmenu.classList.add('hidden'); dom.skillmenu.dataset.kind=''; syncActionDockState(); if(keyboardInput&&hadFocus){ const button=[...dom.menu.querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.a===action)||dom.menu.querySelector('button:not(:disabled)'); button?.focus({preventScroll:true}); } }
function tipFor(u,b){ const a=b.dataset.a;
  if(a==='move')return 'Déplacer · jusqu’à '+u.mov+' cases';
  if(a==='undo')return 'Annuler le déplacement (U)';
  if(a==='attack'){ const w=u.weapons[+b.dataset.wi||0]; const n=G.basicAttacksThisTurn; const reach=getSpec(u,'attack',+b.dataset.wi||0,0); return w.name+' · portée '+(reach.extendedMelee?'1 (diagonales comprises)':(reach.range[0]===reach.range[1]?reach.range[0]:reach.range[0]+'-'+reach.range[1]))+' · puiss '+w.power+' · crit '+Math.round(w.crit*100)+'% · préc '+Math.round(w.acc*100)+'% · 3 niveaux d\'Élan'+(n>0?' · escalade +'+n+' PA':''); }
  if(a==='skill'){ if(!u.skills.length)return 'Aucune compétence disponible'; if(hasS(u,'silence'))return 'Mutisme · compétences bloquées'; return 'Compétences · '+u.ap+' PA'; }
  if(a==='item')return itemsForbidden()?'Objets · interdits par le défi':'Objets · sac ×'+invCount()+' · '+(G.itemsUsedThisTurn+1)+' PA';
  if(a==='support')return 'Soutiens des clans alliés · '+unusedSupports().length+' restant(s), chacun une fois dans ce combat';
  if(a==='wait')return 'Attendre · fin de tour'; return ''; }
function openActionMenu(){ const u=G.active; if(!u||u.team!=='player'||G.over){ closeMenus(); return; }
  dom.menu.classList.remove('hidden'); dom.skillmenu.classList.add('hidden'); dom.skillmenu.dataset.kind='';
  const md=G.movedThisTurn;
  const n=G.basicAttacksThisTurn;
  const atkDis = u.ap<1+n;
  const atkSub = 'Élan · '+(1+n)+' PA';
  const sklDis = !u.skills.length || hasS(u,'silence');
  const itmDis = itemsForbidden() || u.ap<(G.itemsUsedThisTurn+1) || invCount()<=0;
  const supportsLeft=unusedSupports(), supDis=hasS(u,'silence')||!supportsLeft.some(support=>getSpec(u,support.skillId).ap<=u.ap);
  const actions=[(md&&!G.movedBeforeAct)?{key:'undo',icon:'↩',label:'Annuler',detail:'Déplacement',disabled:false}:{key:'move',icon:'✣',label:'Déplacer',detail:u.mov+' cases',disabled:md||hasS(u,'root')||u.immobile}];
  (u.weapons||[]).forEach((w,i)=>actions.push({key:'attack',icon:w.icon||'⚔',label:'Attaquer',detail:atkSub,disabled:atkDis,weaponIndex:i}));
  actions.push({key:'skill',icon:'✦',label:'Compétences',detail:u.ap+' PA',disabled:sklDis},{key:'item',icon:'◇',label:'Objet',detail:itemsForbidden()?'Interdit · défi':'×'+invCount()+' · '+(G.itemsUsedThisTurn+1)+' PA',disabled:itmDis},...(COMBAT_SUPPORTS.length?[{key:'support',icon:'✧',label:'Soutiens',detail:supportsLeft.length+' restant'+(supportsLeft.length>1?'s':''),disabled:supDis}]:[]),{key:'wait',icon:'⌛',label:'Attendre',detail:'Fin du tour',disabled:false});
  dom.menu.innerHTML=renderCombatActionDock(actions,null)+'<div class="lbl"></div>';
  const lbl=dom.menu.querySelector('.lbl');
  dom.menu.querySelectorAll('.ico').forEach(b=>{ b.onclick=()=>onMenu(b.dataset.a,b);
    b.onmouseenter=()=>{ lbl.textContent=tipFor(u,b); lbl.classList.add('on'); };
    b.onmouseleave=()=>{ lbl.classList.remove('on'); }; }); syncActionDockState(); }
function onMenu(a,b){ if(G.mode==='move'||G.mode==='target'){ if(b.classList.contains('is-selected'))cancelToMenu(); return; } if(b.disabled)return; const u=G.active; selectUnit(u);
  if(a==='move')enterMove(); else if(a==='undo')undoMove(); else if(a==='attack')openElanMenu(+b.dataset.wi||0); else if(a==='skill')openSkillMenu(); else if(a==='item')openItemMenu(); else if(a==='support')openSupportMenu(); else if(a==='wait')endTurn(); }
function openElanMenu(wi){ const u=G.active; if(!u)return; combatCue('confirm'); dom.skillmenu.classList.remove('hidden'); dom.skillmenu.dataset.kind='attack'; syncActionDockState(); const n=G.basicAttacksThisTurn;
  let h='<div class="ttl">Élan — '+u.ap+' PA'+(n>0?' · escalade +'+n+' PA':'')+'</div>';
  for(let ch=0;ch<3;ch++){ const sp=getSpec(u,'attack',wi,ch); const dis=sp.ap>u.ap?'dis':'';
    const info=['×'+sp.elanMul.toFixed(1),sp.elanPierce?'perce '+Math.round(sp.elanPierce*100)+'% END':'',ch>=2?'préc +10%':''].filter(Boolean).join(' · ');
    h+='<button type="button" class="btn '+dis+'" data-ch="'+ch+'" title="Coût '+sp.ap+' PA · dégâts '+info+'"'+(dis?' disabled':'')+'>'+sp.name+' <small>'+sp.ap+' PA · '+info+'</small></button>'; }
  h+='<button type="button" class="btn" data-ch="_back">Retour</button>';
  dom.skillmenu.innerHTML=h; dom.skillmenu.querySelectorAll('.btn').forEach(b=>b.onclick=()=>{ if(b.disabled)return; const ch=b.dataset.ch; if(ch==='_back'){ closeSubmenu(); return; } enterTarget(getSpec(u,'attack',wi,+ch)); }); focusSubmenu(); }
function openSkillMenu(){ combatCue('confirm'); const u=G.active; dom.skillmenu.classList.remove('hidden'); dom.skillmenu.dataset.kind='skill'; syncActionDockState();
  const skills=u.skills.map(id=>{ const s=SKILLS[id],sp=getSpec(u,id),isRevive=sp.revive||(s.type==='revive'); return {id,name:sp.name,cost:sp.ap,description:s.desc||sp.desc||'',facts:describeSkillFacts(sp),icon:sp.icon||s.icon,upgradeLevel:sp.upgradeLevel,disabled:sp.ap>u.ap||(isRevive&&!G.units.some(x=>!x.alive&&x.downed&&x.team===u.team))}; });
  // OD-2026-11-07-E: only the skills the hero can use; the hero sheet lists the locked ones.
  dom.skillmenu.innerHTML='<div class="ttl">Compétences <small>'+u.ap+' PA</small></div>'+renderCombatSkillRows(skills)+'<button type="button" class="btn combat-menu-back" data-s="_back">Retour</button>';
  dom.skillmenu.querySelectorAll('.btn').forEach(b=>b.onclick=()=>{ if(b.disabled)return; const id=b.dataset.s; if(id==='_back'){ closeSubmenu(); return; } enterTarget(getSpec(u,id)); }); focusSubmenu(); }
function itemSpec(id){ const it=ITEMS[id]; const base={key:'item',itemId:id,name:it.name,ap:1+G.itemsUsedThisTurn,range:it.range,radius:it.radius||0,self:false,item:true,desc:it.desc};
  if(it.effect==='heal')  return Object.assign(base,{type:'heal',power:0,heal:true,support:true,flatHeal:it.flatHeal});
  if(it.effect==='revive')return Object.assign(base,{type:'revive',power:it.power||0.5,revive:true,support:true,targetMode:'ally'});
  if(it.effect==='ap')    return Object.assign(base,{type:'buff',power:0,support:true,apRestore:it.apRestore});
  if(it.effect==='cure')  return Object.assign(base,{type:'buff',power:0,support:true,cure:true});
  if(it.effect==='bomb')  return Object.assign(base,{type:'mag', power:0,offensive:true,acc:1,flatDmg:it.flatDmg});
  if(it.effect==='grenade') return Object.assign(base,{type:'mag', power:0,offensive:true,acc:1,flatDmg:it.flatDmg,status:it.status,statusTurns:it.statusTurns,targetMode:'enemy'});
  return base; }
function invCount(){ let n=0; for(const k in G.inv)n+=G.inv[k]; return n; }
// Set 1.20.0 (COMBAT_AND_VFX "Clan supports"): each support is an existing skill, usable once in the fight through the
// normal action legality, AP and targeting. It is not an item: it never touches the bag, the item counters or a challenge.
function unusedSupports(){ return COMBAT_SUPPORTS.filter(support=>!G.supportsUsed?.has(support.id)); }
function openSupportMenu(){ combatCue('confirm'); const u=G.active; dom.skillmenu.classList.remove('hidden'); dom.skillmenu.dataset.kind='support'; syncActionDockState();
  let h='<div class="ttl">Soutiens des clans — '+u.ap+' PA</div>';
  for(const support of COMBAT_SUPPORTS){ const used=G.supportsUsed.has(support.id); const spec=getSpec(u,support.skillId); const dis=used||spec.ap>u.ap||hasS(u,'silence');
    h+='<button type="button" class="btn '+(dis?'dis':'')+'" data-s="'+escHTML(support.id)+'" title="'+escHTML((SKILLS[support.skillId].desc||'')+' '+describeSkillFacts(spec))+'"'+(dis?' disabled':'')+'>'+escHTML(support.clanLabel)+' : '+escHTML(support.label)+' <small>'+(used?'utilisé':spec.ap+' PA')+'</small></button>'; }
  h+='<button type="button" class="btn" data-s="_back">Retour</button>';
  dom.skillmenu.innerHTML=h; dom.skillmenu.querySelectorAll('.btn').forEach(b=>b.onclick=()=>{ if(b.disabled)return; const id=b.dataset.s; if(id==='_back'){ closeSubmenu(); return; }
    const support=COMBAT_SUPPORTS.find(entry=>entry.id===id); if(!support||G.supportsUsed.has(id))return;
    enterTarget({...getSpec(u,support.skillId),clanSupportId:support.id,name:support.label}); }); focusSubmenu(); }
function openItemMenu(){ if(itemsForbidden())return; combatCue('confirm'); const u=G.active; dom.skillmenu.classList.remove('hidden'); dom.skillmenu.dataset.kind='item'; syncActionDockState(); const nextCost=G.itemsUsedThisTurn+1; let h='<div class="ttl">Objets — sac commun · '+u.ap+' PA</div>'; let any=false;
  for(const id in ITEMS){ const n=G.inv[id]||0; const it=ITEMS[id]; const hasKoAlly=it.effect!=='revive'||G.units.some(x=>!x.alive&&x.downed&&x.team===u.team); const dis=n<=0||u.ap<nextCost||!hasKoAlly; if(n>0)any=true; h+='<button type="button" class="btn '+(dis?'dis':'')+'" data-i="'+id+'" title="'+escHTML(it.desc)+'"'+(dis?' disabled':'')+'>'+escHTML(it.name)+' <small>×'+n+' · '+nextCost+' PA</small></button>'; }
  if(!any)h+='<div class="btn dis">Sac vide</div>';
  h+='<button type="button" class="btn" data-i="_back">Retour</button>';
  dom.skillmenu.innerHTML=h; dom.skillmenu.querySelectorAll('.btn').forEach(b=>b.onclick=()=>{ if(b.disabled)return; const id=b.dataset.i; if(id==='_back'){ closeSubmenu(); return; } enterTarget(itemSpec(id)); }); focusSubmenu(); }
// ============================= WAVES =============================
// Set 1.19.0 (OD-2026-11-07-G): a guardian's second wave enters by a dedicated path that is neither the skirmish wave
// transition nor a result: no result card, cue or campaign message, and the fight goes on. Same formation and stats on the
// free cells nearest its authored cells (never on a fallen body); the company gets nothing back, the round counter keeps
// running, and the new enemies act from the next round's turn order.
function freeWaveCell(gx,gz,size=1){
  // Every footprint cell must lie in the grid, be walkable, unoccupied and free of a fallen body (large units included).
  const body=c=>G.units.some(u=>!u.alive&&c.gx>=u.gx&&c.gx<u.gx+(u.size||1)&&c.gz>=u.gz&&c.gz<u.gz+(u.size||1));
  const fits=(x,z)=>{ for(let dx=0;dx<size;dx++)for(let dz=0;dz<size;dz++){ const c=cellAt(x+dx,z+dz); if(!c||!c.walkable||c.occupant||body(c))return false; } return true; };
  if(fits(gx,gz))return cellAt(gx,gz);
  for(let r=1;r<=7;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){ if(Math.abs(dx)+Math.abs(dz)!==r)continue; if(fits(gx+dx,gz+dz))return cellAt(gx+dx,gz+dz); }
  return null;
}
function enterCampaignWave(){
  G.wave++;
  for(const def of encounterFoeDefs()){ const cell=freeWaveCell(def.gx,def.gz,def.size||1); if(cell)createUnit({...def,gx:cell.gx,gz:cell.gz}); }
  const text='Vague '+G.wave+' / '+COMBAT_WAVES+' — des renforts entrent sur le terrain';
  logMsg('— '+text+' —'); setHint(text);
  const status=byId('combat-cell-status'); if(status)status.textContent=text;
  refreshTurnbar();
}
// Set 1.20.0 (COMBAT_AND_VFX "Boss phases"): the final fight's next phase enters by the wave's non-result path once the
// previous phase's foes fall: no result, nothing restored or reset for the company, the round counter keeps running. Its
// boss is chosen by the fight and its phase, on the free cells nearest its authored cells.
function enterCampaignPhase(){
  const phase=COMBAT_PHASES[G.phase-1]; const defs=campaignPhaseDefs(G.phase-1); G.phase++;
  for(const def of defs){ const cell=freeWaveCell(def.gx,def.gz,def.size||1); if(cell)createUnit({...def,gx:cell.gx,gz:cell.gz}); }
  const text='Phase '+G.phase+' / '+(COMBAT_PHASES.length+1)+' — '+phase.label;
  logMsg('— '+text+' —'); setHint(text);
  const status=byId('combat-cell-status'); if(status)status.textContent=text;
  refreshTurnbar();
}
/** The units of COMBAT_PHASES[index] on their authored cells: its boss (fight phase index + 2), then its escorts. */
function campaignPhaseDefs(index){
  const phase=COMBAT_PHASES[index]; if(!phase)return [];
  const bossDef=BOSS_DEFS.find(b=>b.combatIds?.includes(COMBAT_ID)&&b.phase===index+2);
  return [
    ...(bossDef?[{...bossDef,combatPoseUnitId:phase.bossVisualId||null,gx:6,gz:1,size:2,immobile:true,boss:true}]:[]),
    ...(phase.escortVisualIds||[]).filter(id=>!VISUAL_UNIT_TEMPLATES[id]?.elite)
      .map((id,index)=>unitDefFromVisual(id,index,ESCORT_VISUAL_POSITIONS)).filter(Boolean),
  ];
}
function freeNear(gx,gz){ const c=cellAt(gx,gz); if(c&&c.walkable&&!c.occupant)return c; for(let r=1;r<=7;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){ if(Math.abs(dx)+Math.abs(dz)!==r)continue; const cc=cellAt(gx+dx,gz+dz); if(cc&&cc.walkable&&!cc.occupant)return cc; } return null; }
function spawnWave(wave){ const k=1+0.18*(wave-1); const foes=DEFS.filter(d=>d.team==='foe'); const list=foes.slice();
  if(wave%2===0&&list.length<4)list.push(Object.assign({},foes[0],{name:'Renfort',gx:5,gz:0}));
  for(const d of list){ const cell=freeNear(d.gx,d.gz); if(!cell)continue; createUnit(Object.assign({},d,{gx:cell.gx,gz:cell.gz,hp:Math.round(d.hp*k),str:Math.round(d.str*k),mag:Math.round(d.mag*k),end:Math.round(d.end*k)})); } }
function startNextWave(){ restoreUnitFocus(); for(const u of G.units)clearBossIntentPresentation(u); G.wave++;
  for(const u of G.units.filter(x=>x.team==='foe')) removeUnit(u);
  for(const u of G.units.filter(x=>x.team==='player')){
    if(!u.alive){ const cur=u.cell(); if(!cur||(cur.occupant&&cur.occupant!==u)){ const f=(G.deployZone||[]).find(z=>!z.occupant); if(f){ u.gx=f.gx; u.gz=f.gz; } } reviveUnit(u,u.maxhp); }
    else u.hp=u.maxhp;
    u.statuses={}; u.ap=0; u._taunter=null; u.mat.color.set('#ffffff'); u.mat.opacity=1; resetUnitSpriteScale(u); u.spr.rotation.z=0; u.blob.material.opacity=COMBAT_PRESENTATION.units.shadowOpacity; if(u.teamRing)u.teamRing.material.opacity=COMBAT_PRESENTATION.units.teamRingOpacity;
    placeUnit(u,u.gx,u.gz,true); refreshPanel(u); }
  spawnWave(G.wave); G.over=false; G.round=0; G.mode='idle'; logMsg('— Vague '+G.wave+' approche ! —'); startRound(); }
function showCombatResult(presentation,onClick){
  if(presentation.tone==='victory'||presentation.tone==='defeat')combatAudio.outcome(presentation.tone);
  dom.banner.className='combat-result-overlay combat-result-overlay--'+presentation.tone;
  dom.banner.innerHTML=renderCombatResult({...presentation,participants:G.deployedUnits});
  const action=byId('combat-result-action');
  action.onclick=()=>{ if(action.disabled)return; action.disabled=true; combatCue('confirm'); onClick(); };
  action.focus();
}
// ============================= END BEAT =============================
// The fight is decided: the company still standing celebrates a moment before the result card (operator, 2026-11-03),
// and a lost fight leaves the last blow time to land. Presentation only: the outcome is already settled, and the
// card, its fanfare and the campaign result simply come after the beat.
const VICTORY_BEAT_S=1.7, DEFEAT_BEAT_S=1.1;
function celebrateVictory(){
  G.units.filter(u=>u.team==='player'&&u.alive).forEach((u,i)=>{ window.setTimeout(()=>{
    if(_runtimeDisposed||!u.alive)return; playPixelAnim(u,'cast'); if(REDUCED_GRAPHICS)return;
    // Two hops on the spot: the raised weapon is the cheer, the hops its energy.
    const y=u.grp.position.y, hop=()=>tweenP(u.grp.position,{y:y+0.3},0.15,easeOutCubic).then(()=>tweenP(u.grp.position,{y},0.17,easeInOut));
    void hop().then(()=>wait(0.06)).then(hop);
  },i*130); });
}
function afterEndBeat(seconds,show){ window.setTimeout(()=>{ if(!_runtimeDisposed)show(); },seconds*1000); }
function winWave(){ if(G.over)return; restoreUnitFocus(); for(const u of G.units)clearBossIntentPresentation(u); G.over=true; G.mode='over'; closeMenus(); clearHL(); if(selRing)selRing.visible=false; if(faceArrow)faceArrow.visible=false;
  combatCue('victory'); logMsg('— Vague '+G.wave+' vaincue ! —'); celebrateVictory();
  afterEndBeat(VICTORY_BEAT_S,()=>{ if(CAMPAIGN_MODE){
    showCombatResult({tone:'victory',title:'Victoire',subtitle:COMBAT_LABEL,detailLabel:'Objectif sécurisé',detail:COMBAT_OBJECTIVE,buttonLabel:'Continuer la chronique',rewards:COMBAT_REWARDS},()=>notifyCampaignResult(true));
  } else {
    showCombatResult({tone:'wave',title:'Vague '+G.wave+' vaincue',subtitle:'La formation tient encore la ligne.',detailLabel:'Mode escarmouche',detail:'Renforts imminents',buttonLabel:'Vague '+(G.wave+1)+' ▶'},()=>{ dom.banner.className='hidden'; startNextWave(); });
  } }); }
function endGame(win){ if(G.over)return; combatCue(win?'victory':'defeat'); restoreUnitFocus(); for(const u of G.units)clearBossIntentPresentation(u); G.over=true; G.mode='over'; closeMenus(); clearHL(); if(selRing)selRing.visible=false; if(faceArrow)faceArrow.visible=false;
  if(win)celebrateVictory();
  afterEndBeat(win?VICTORY_BEAT_S:DEFEAT_BEAT_S,()=>showCombatResult({tone:win?'victory':'defeat',title:win?'Victoire':'Défaite',subtitle:win?'Élyndra est sauvée !':'Votre équipe a été vaincue…',detailLabel:win?'Issue':CAMPAIGN_MODE?'Sauvegarde':'Nouvel essai',detail:win?'Combat terminé':CAMPAIGN_MODE?'Recharger la dernière sauvegarde de cette partie':'Rejouer le combat',buttonLabel:CAMPAIGN_MODE?(win?'Revenir à la carte':'Recharger la sauvegarde'):'Rejouer'},()=>CAMPAIGN_MODE?notifyCampaignResult(Boolean(win)):location.reload()));
  logMsg(win?'— VICTOIRE —':'— DÉFAITE —'); }

// ============================= RENDER LOOP =============================
let _last=performance.now(), _t=0,_diagnosticsAt=0,_animationFrame=0,_runtimeDisposed=false;
// QA captures on a software renderer run at a few frames per second: `?dtcap=0.5`
// lets presentation time follow the wall clock there (dev QA only).
const FRAME_DT_CAP=(import.meta.env.DEV&&QA_ENABLED&&Number(new URLSearchParams(location.search).get('dtcap')))||0.05;
function animate(){ if(_runtimeDisposed)return; _animationFrame=requestAnimationFrame(animate);
  const now=performance.now(); const realDt=Math.min(FRAME_DT_CAP,(now-_last)/1000); _last=now;
  // Slow motion (ultimate impacts, critical hits) scales gameplay presentation time only.
  if(G.slowUntil&&now>=G.slowUntil){ G.timeScale=1; G.slowUntil=0; }
  const dt=realDt*(G.timeScale||1); _t+=dt;
  updateTweens(dt); cameraFeedback.tick(realDt); applyCam(realDt); if(!G.fxFrozen)fxEngine.update(dt);
  // V2.6.1: Feed shake sample into the screen-space post-process pass.
  const _shakeSample=cameraFeedback.sample();
  const _shakeOffset=shakeSampleToUvOffset(_shakeSample,innerWidth,innerHeight);
  ImpactShake.uniforms.shakeOffset.value.set(_shakeOffset.x,_shakeOffset.y);
  for(const u of G.units){ const dx=camera.position.x-u.grp.position.x, dz=camera.position.z-u.grp.position.z; u.spr.rotation.y=Math.atan2(dx,dz); if(u.outline){ u.outline.rotation.y=u.spr.rotation.y; u.outline.material.opacity=Math.max(0.16,u.mat.opacity*0.44); }
    if(u.teamRing){ if(!u.alive){ u.teamRing.material.opacity=0; if(u.teamRingUnder)u.teamRingUnder.material.opacity=0; if(u.teamGlow)u.teamGlow.material.opacity=0; } else if(!u._motionPlaying){ const isActive=u===G.active&&!G.stage&&!G.over,isHover=G.hoverUnit===u,isTarget=G.mode==='target'&&G.pending&&G.pending.keys.has(cellKey(u.gx,u.gz))&&G.active&&u.team!==G.active.team,dim=Math.min(1,Math.max(0,u.mat.opacity)); u.teamRing.material.opacity=Math.min(1,COMBAT_PRESENTATION.units.teamRingOpacity*(isActive?1.16:(isTarget?1.12:(isHover?1.08:0.94))))*dim; if(u.teamRingUnder)u.teamRingUnder.material.opacity=(isActive ? .68 : (isTarget ? .64 : (isHover ? .6 : .5)))*dim; if(u.teamGlow)u.teamGlow.material.opacity=(isActive ? .28 : (isTarget ? .25 : (isHover ? .22 : (u.team==='player' ? .15 : .17))))*dim; } }
    syncBossIntentPresentation(u,_t);
    if(u.pixel)u.pixel.update(dt);
    // Pixel sprites bob on whole art pixels so the grid never swims.
    if(u.alive){ const bob=u===G.active&&!REDUCED_GRAPHICS?Math.sin(_t*3.2)*0.05:0; u.spr.position.y=u.baseY+(u.pixel?Math.round(bob*PIXEL_PX_PER_UNIT)/PIXEL_PX_PER_UNIT:bob); } syncStatusIndicators(u,_t); }
  Grade.uniforms.time.value=_t*1000;
  for(const m of G_timeMats) if(m.uniforms&&m.uniforms.t) m.uniforms.t.value=_t;
  if(G.dust){ G.dust.mesh.visible=!REDUCED_GRAPHICS; const p=G.dust.mesh.geometry.attributes.position; for(let i=0;i<G.dust.N;i++){ let y=p.getY(i)+G.dust.spd[i]*dt; if(y>7.5)y=0.3; p.setY(i,y); p.setX(i,p.getX(i)+Math.sin(_t+i)*0.0016); } p.needsUpdate=true; }
  if(G.environment)G.environment.update(_t,dt,REDUCED_GRAPHICS);
  if(G.arena)G.arena.update(_t,dt,camera);
  if(G.backgroundLayers)G.backgroundLayers.update(dt,camera,REDUCED_GRAPHICS);
  if(G.groundCover){
    const tactical=G.mode==='move'||G.mode==='target';
    G.groundCover.material.opacity=REDUCED_GRAPHICS ? .18 : (tactical ? COMBAT_PRESENTATION.arena.groundCoverOpacityTactical : (G.mode==='deploy' ? COMBAT_PRESENTATION.arena.groundCoverOpacityDeploy : COMBAT_PRESENTATION.arena.groundCoverOpacityIdle));
    G.groundCover.visible=!G.stage;
  }
  if(G.gridLines){
    const tactical=G.mode==='deploy'||G.mode==='move'||G.mode==='target',selected=G.active&&(G.mode==='menu'||G.mode==='idle');
    const gridOp=GRID_DEBUG_ENABLED?1:(G.stage ? COMBAT_PRESENTATION.arena.gridOpacityStage : (tactical ? COMBAT_PRESENTATION.arena.gridOpacityTactical : (selected ? COMBAT_PRESENTATION.arena.gridOpacitySelected : COMBAT_PRESENTATION.arena.gridOpacityIdle)));
    G.gridLines.material.opacity=Math.min(.24,gridOp*.34);
    if(G.gridBandUnderMaterial)G.gridBandUnderMaterial.opacity=G.stage ? .16 : (tactical ? .66 : (selected ? .52 : .38));
    if(G.gridBandCoreMaterial)G.gridBandCoreMaterial.opacity=G.stage ? .2 : (tactical ? .94 : (selected ? .8 : .64));
    if(G.gridBandGlowMaterial)G.gridBandGlowMaterial.opacity=G.stage ? .04 : (tactical ? .26 : (selected ? .18 : .12));
    if(G.gridKnotMaterial)G.gridKnotMaterial.opacity=G.stage ? .12 : (tactical ? .72 : (selected ? .58 : .44));
  }
  if(hlMeshes.length){ for(const m of hlMeshes){ if(REDUCED_GRAPHICS){ m.material.opacity=m.userData.baseOp||0.28; } else { const p=m.userData.pulse||0.08,k=1-p+p*Math.sin(_t*4.2); m.material.opacity=(m.userData.baseOp||0.28)*k; } } }
  if(G.rays){ for(const r of G.rays){ if(r.map)r.map.offset.x=(r.map.offset.x+r.spd*dt)%1; r.mat.opacity=REDUCED_GRAPHICS?0:Math.max(0,r.base+Math.sin(_t*r.pulse+r.ph)*r.amp); } }
  updateSelectors();
  composer.render();
  if(now-_diagnosticsAt>=250){ _diagnosticsAt=now; let walkable=0,blocked=0; for(const column of G.grid)for(const cell of column){ if(!cell)continue; if(cell.walkable)walkable++; else blocked++; }
    window.__COMBAT_DIAGNOSTICS={drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,reducedGraphics:REDUCED_GRAPHICS,requestedReducedGraphics:REQUESTED_REDUCED_GRAPHICS,units:G.units.length,activeTweens:tweens.length,activeVfxObjects:combatVfxSystem.activeObjectCount,grid:{width:CFG.W,depth:CFG.D,walkable,blocked}};
  }
}

// ============================= DEPLOYMENT =============================
function inZone(gx,gz){ return G.deployZone.some(z=>z.gx===gx&&z.gz===gz); }
function computeDeployZone(){ G.deployZone=[]; for(let gx=0;gx<=1;gx++)for(let gz=0;gz<CFG.D;gz++){ const c=cellAt(gx,gz); if(c&&c.walkable)G.deployZone.push(c); } }
function overviewCam(){ }
function drawDeployZone(){ clearHL(); const keys=new Set(G.deployZone.map(c=>cellKey(c.gx,c.gz))); addInvalidTiles(keys,false); for(const c of G.deployZone){ if(c.occupant){ addHL(c.gx,c.gz,CFG.COL.ally,COMBAT_PRESENTATION.arena.deployTileOpacity*.5,'range'); continue; } addHL(c.gx,c.gz,CFG.COL.move,COMBAT_PRESENTATION.arena.deployTileOpacity,'move'); } }
function playerDefinitions(){
  if(CAMPAIGN_MODE&&CAMPAIGN_SQUAD.length) return orderDeploymentCandidates(CAMPAIGN_SQUAD.map(campaignDef),PREFERRED_UNIT_IDS);
  return DEFS.filter(d=>d.team==='player').map((d,index)=>Object.assign({id:'standalone-'+index},d));
}
function removeUnit(u){ if(u.size>1)clearBossCells(u); else { const c=u.cell&&u.cell(); if(c&&c.occupant===u)c.occupant=null; } killSpriteMotion(u); disposeStatusIndicators(u); disposeBossIntentPresentation(u); if(u.grp){ scene.remove(u.grp); u.grp.traverse(object=>{ if(object.geometry)object.geometry.dispose(); if(object.material){ const materials=Array.isArray(object.material)?object.material:[object.material]; for(const material of materials)material.dispose(); } }); } const i=G.units.indexOf(u); if(i>=0)G.units.splice(i,1); const d=G.deployedUnits.indexOf(u); if(d>=0)G.deployedUnits.splice(d,1); }
function playerDeployLimit(){ return (QA_DEPLOY_ALL||STAGE_QA_ENABLED)&&G.rosterDefs&&G.rosterDefs.length?G.rosterDefs.length:MAX_PLAYER_UNITS; }
function deployDefById(id){ return G.rosterDefs.find(d=>(d.campaignId||d.name)===id); }
function deployedById(id){ return G.deployedUnits.find(u=>(u.campaignId||u.name)===id); }
function deployedIds(){ return new Set(G.deployedUnits.map(u=>u.campaignId||u.name)); }
function deployUnit(gx,gz,id=G.selectedDeployId){
  const def=deployDefById(id); if(!def)return null;
  const previous=deployedById(id);
  if(previous){ placeUnit(previous,gx,gz,true); return previous; }
  if(G.deployedUnits.length>=playerDeployLimit()){ toast('Limite de '+playerDeployLimit()+' unités atteinte'); return null; }
  const u=createUnit(Object.assign({},def,{gx,gz})); G.deployedUnits.push(u); return u;
}
function resetDeploy(){
  for(const u of G.deployedUnits.slice())removeUnit(u);
  G.selectedDeployId=null; dom.panel.classList.add('hidden','deploy-preview');
  drawDeployZone(); openDeployMenu(); setHint('Déploiement — choisissez une unité puis une case disponible');
}
function autoDeploy(){
  for(const u of G.deployedUnits.slice())removeUnit(u);
  const preferred=PREFERRED_UNIT_IDS.map(deployDefById).filter(Boolean);
  const rest=G.rosterDefs.filter(d=>!preferred.includes(d));
  const limit=playerDeployLimit();
  const picks=[...preferred,...rest].slice(0,limit);
  const formation=[[0,0],[0,3],[1,1],[1,2]].map(([gx,gz])=>cellAt(gx,gz)).filter(Boolean);
  for(const def of picks){ const c=formation.find(z=>!z.occupant)||G.deployZone.find(z=>!z.occupant); if(!c)break; deployUnit(c.gx,c.gz,def.campaignId||def.name); }
  drawDeployZone(); openDeployMenu(); setHint(G.deployedUnits.length+' / '+limit+' unités prêtes');
}
function beginBattle(){ if(!canStartDeployment(G.deployedUnits.length,playerDeployLimit()))return; combatCue('confirm'); G.mode='idle'; syncCombatHudCamera(); dom.menu.classList.remove('deploy-roster'); dom.panel.classList.remove('deploy-preview'); if(dom.objective.querySelector('details'))dom.objective.querySelector('details').open=false; clearHL(); closeMenus(); refreshTurnbar(); startRound(); }
function deploymentCard(def){
  const id=def.campaignId||def.name,active=G.selectedDeployId===id,deployed=deployedIds().has(id);
  return renderDeploymentCard({...def,portrait:uiPortraitFor(def.portrait)},id,active,deployed);
}
function openDeployMenu(){
  const restoreFocus=keyboardInput?captureDeploymentFocus(dom.menu):()=>{};
  renderObjective(); dom.menu.classList.remove('hidden'); dom.menu.classList.add('deploy-roster'); dom.skillmenu.classList.add('hidden');
  const size=4,pages=Math.max(1,Math.ceil(G.rosterDefs.length/size)); G.deployPage=cl(G.deployPage,0,pages-1);
  const visible=G.rosterDefs.slice(G.deployPage*size,G.deployPage*size+size);
  dom.menu.innerHTML='<div class="deploy-head"><span>DÉPLOIEMENT</span><b aria-live="polite">'+G.deployedUnits.length+' / '+playerDeployLimit()+' prêtes</b></div>'+
    // Set 1.18.0: the objective panel is hidden while deploying, so the challenge is stated here before the fight.
    (COMBAT_CHALLENGE?'<p class="deploy-challenge"><b>Défi</b> · '+escHTML(COMBAT_CHALLENGE.condition)+' · Prime : '+escHTML(COMBAT_CHALLENGE.prime)+' si la condition est tenue</p>':'')+
    (CAMPAIGN_MODE&&COMBAT_WAVES>1?'<p class="deploy-challenge"><b>'+COMBAT_WAVES+' vagues</b> · la seconde entre dès que la première tombe, sans soin entre les deux</p>':'')+
    (CAMPAIGN_MODE&&COMBAT_PHASES.length?'<p class="deploy-challenge"><b>'+(COMBAT_PHASES.length+1)+' phases</b> · '+COMBAT_PHASES.map(phase=>escHTML(phase.label)).join(', ')+' entre dès que la phase précédente tombe, sans soin entre les deux</p>':'')+
    (CAMPAIGN_MODE&&COMBAT_SUPPORTS.length?'<p class="deploy-challenge"><b>Soutiens</b> · '+COMBAT_SUPPORTS.map(support=>escHTML(support.clanLabel)+' : '+escHTML(support.label)+' ('+escHTML(SKILLS[support.skillId].name)+')').join(' · ')+' · chacun une fois dans ce combat</p>':'')+
    '<div class="deploy-list">'+visible.map(deploymentCard).join('')+'</div>'+
    '<div class="deploy-pages"><button type="button" aria-label="Page précédente" data-d="prev" '+(G.deployPage===0?'disabled':'')+'>‹</button><span>'+(G.deployPage+1)+' / '+pages+'</span><button type="button" aria-label="Page suivante" data-d="next" '+(G.deployPage>=pages-1?'disabled':'')+'>›</button></div>'+
    '<div class="deploy-actions"><button type="button" data-d="auto">Auto</button><button type="button" data-d="reset" '+(!G.deployedUnits.length?'disabled':'')+'>Retirer tout</button>'+
    '<button type="button" class="deploy-start" data-d="start" '+(!canStartDeployment(G.deployedUnits.length,playerDeployLimit())?'disabled':'')+'>Lancer le combat</button></div>';
  dom.menu.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{ if(G.selectedDeployId!==b.dataset.unit)combatCue('navigate'); G.selectedDeployId=b.dataset.unit; openDeployMenu(); const d=deployDefById(G.selectedDeployId); if(d)selectUnitData(d); setHint('Placez « '+(d?.name||'unité')+' » sur une case disponible'); focusDeploymentField(); });
  dom.menu.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>onDeploy(b.dataset.d,b));
  restoreFocus();
}
function renderDefinitionPanel(def,deployed=false){ dom.panel.dataset.team='player'; dom.panel.classList.remove('hidden'); dom.panel.classList.add('deploy-preview'); dom.panel.innerHTML=renderDeploymentPreview(def,deployed); }
function selectUnitData(def){ const deployed=deployedById(def.campaignId||def.name); G.selected=deployed||null; renderDefinitionPanel(deployed||def,Boolean(deployed)); }
function onDeploy(a,b){ if(b.disabled)return; if(a==='auto'){autoDeploy();combatCue('confirm');} else if(a==='reset'){resetDeploy();combatCue('back');} else if(a==='start')beginBattle(); else if(a==='prev'){G.deployPage--;combatCue('navigate');openDeployMenu();}else if(a==='next'){G.deployPage++;combatCue('navigate');openDeployMenu();} }
function startDeployment(){
  G.mode='deploy'; G.deployedUnits=[]; G.rosterDefs=playerDefinitions(); G.deployPage=0;
  syncCombatHudCamera();
  G.selectedDeployId=null;
  computeDeployZone(); overviewCam(); drawDeployZone(); dom.help.classList.remove('hidden'); dom.panel.classList.add('hidden','deploy-preview');
  setHint('Déploiement — choisissez une unité puis une case disponible'); openDeployMenu();
}

// ============================= TUTORIAL =============================
let TUTORIAL_SEEN=false;
try{ TUTORIAL_SEEN=localStorage.getItem('rpg-tutorial-seen')==='1'; }catch(e){}
let tutorialPage=0;
const TUTORIAL_PAGES=5;

function buildTutorialDots(){
  if(!dom.tutorial)return;
  const dots=dom.tutorial.querySelector('.tutorial-dots');
  if(!dots)return;
  dots.innerHTML='';
  for(let i=0;i<TUTORIAL_PAGES;i++){
    const d=document.createElement('div');
    d.className='tutorial-dot'+(i===tutorialPage?' active':'');
    dots.appendChild(d);
  }
}
function tutGoTo(idx){
  if(!dom.tutorial)return;
  tutorialPage=idx;
  dom.tutorial.querySelectorAll('.tutorial-page').forEach(p=>p.classList.toggle('active',+p.dataset.page===idx));
  buildTutorialDots();
  const nextBtn=dom.tutorial.querySelector('[data-action="next"]');
  const startBtn=dom.tutorial.querySelector('[data-action="start"]');
  if(nextBtn)nextBtn.classList.toggle('hidden',idx>=TUTORIAL_PAGES-1);
  if(startBtn)startBtn.classList.toggle('hidden',idx<TUTORIAL_PAGES-1);
}
function closeTutorial(){
  if(!dom.tutorial)return;
  dom.tutorial.classList.add('hidden');
  try{ localStorage.setItem('rpg-tutorial-seen','1'); }catch(e){}
  if(bossTutorialQueued){
    bossTutorialQueued=false;
    dom.bossTutorial.classList.remove('hidden');
    dom.bossTutorial.querySelector('[data-action="start"]')?.addEventListener('click',closeBossTutorial);
  }
}
let tutorialBound=false;
function bindTutorial(){
  if(tutorialBound||!dom.tutorial)return;
  tutorialBound=true;
  dom.tutorial.querySelector('[data-action="next"]')?.addEventListener('click',()=>{
    if(tutorialPage<TUTORIAL_PAGES-1)tutGoTo(tutorialPage+1);
  });
  dom.tutorial.querySelector('[data-action="skip"]')?.addEventListener('click',closeTutorial);
  dom.tutorial.querySelector('[data-action="start"]')?.addEventListener('click',closeTutorial);
}
/** Once per chronicle, or again on request from the help panel (final audit 2026-11-11, A2). */
function showTutorial(force=false){
  if(!dom.tutorial||(TUTORIAL_SEEN&&!force))return;
  bindTutorial();
  dom.tutorial.classList.remove('hidden');
  tutGoTo(0);
  dom.tutorial.querySelector('[data-action="next"]')?.focus({preventScroll:true});
}
function isBossOrEliteEncounter(){ return IS_BOSS_COMBAT||ENCOUNTER_ENEMY_VISUAL_IDS.some(id=>VISUAL_UNIT_TEMPLATES[id]?.elite); }
function replayTutorial(){ if(isBossOrEliteEncounter()&&dom.bossTutorial)bossTutorialQueued=true; showTutorial(true); }
document.querySelector('[data-replay-tutorial]')?.addEventListener('click',replayTutorial);
/** The open tutorial card, if any: Escape closes it instead of reaching the battlefield shortcuts. */
function openTutorialCard(){ return [dom.tutorial,dom.bossTutorial].find(card=>card&&!card.classList.contains('hidden'))||null; }

let BOSS_TUTORIAL_SEEN=false;
try{ BOSS_TUTORIAL_SEEN=localStorage.getItem('rpg-boss-tutorial-seen')==='1'; }catch(e){}
let bossTutorialQueued=false;
function closeBossTutorial(){
  if(!dom.bossTutorial)return;
  dom.bossTutorial.classList.add('hidden');
  try{ localStorage.setItem('rpg-boss-tutorial-seen','1'); }catch(e){}
}
function showBossTutorial(){
  if(!dom.bossTutorial||BOSS_TUTORIAL_SEEN)return;
  if(!isBossOrEliteEncounter())return;
  if(!dom.tutorial||dom.tutorial.classList.contains('hidden')){
    dom.bossTutorial.classList.remove('hidden');
    dom.bossTutorial.querySelector('[data-action="start"]')?.addEventListener('click',closeBossTutorial);
  } else {
    bossTutorialQueued=true;
  }
}

// ============================= DEVELOPMENT QA =============================
function qaPrepareCombat(){
  if(G.mode!=='deploy')return;
  autoDeploy();
  beginBattle();
}
function qaMotionUnit(preferBoss=false){ return (preferBoss?aliveUnits().find(unit=>unit.boss||unit.elite):null)||G.active&&G.active.alive&&G.active||aliveUnits('foe')[0]||aliveUnits('player')[0]||aliveUnits()[0]||null; }
function clearQaBossIntentPreview(){ for(const unit of G.units){ unit._bossIntentPreview=undefined; clearBossIntentPresentation(unit); } }
async function playQaMotionScenario(scenario){
  const bossAlert=scenario==='boss-charge'||scenario==='boss-ultimate'; qaPrepareCombat(); const source=qaMotionUnit(scenario==='boss'||bossAlert),target=aliveUnits(source&&source.team==='player'?'foe':'player')[0]||source; if(!source)return;
  G.busy=true;
  try{
    if(bossAlert){ clearQaBossIntentPreview(); source._bossIntentPreview=scenario==='boss-ultimate'?'ultimate':'charge'; syncBossIntentPresentation(source,_t); }
    else if(scenario==='hit')await playUnitHitReaction(source,{source:target});
    else if(scenario==='critical')await playUnitHitReaction(source,{source:target,critical:true});
    else if(scenario==='ko-revive'){ const hp=source.hp; await knockOut(source,target); await wait(.18); await reviveUnit(source,hp); }
    else { const preset=scenario==='light'?'melee_light':scenario==='heavy'||scenario==='boss'?'melee_heavy':scenario==='ranged'?'ranged_attack':scenario==='support'?'heal_cast':'magic_cast'; await playSpriteMotion(source,preset,{target,motionDurationScale:scenario==='boss'?1.16:1,motionIntensity:scenario==='boss'?1.14:1,onImpact:async()=>{ if(scenario==='heavy'||scenario==='boss')screenShake(scenario==='boss'?.34:.24,.22); }}); }
  } finally { for(const unit of G.units)if(unit.alive)restoreUnitVisualBaseline(unit); G.busy=false; }
}
function resetQaMotion(){ clearQaBossIntentPreview(); for(const unit of G.units){ killSpriteMotion(unit); if(unit.alive)restoreUnitVisualBaseline(unit); } cameraFeedback.clear(); void restoreCam(); }
const STAGE_QA_ACTIONS=[
  {key:'attack',label:'Stage: Attaque'},
  {key:'w_lion_surge',label:'Ultime: Lion'},
  {key:'p_radiant_judgement',label:'Ultime: Jugement'},
  {key:'d_devouring_eclipse',label:'Ultime: Éclipse'},
  {key:'l_firmament_lance',label:'Ultime: Lance'},
  {key:'n_dark_meteor',label:'Ultime: Météore'},
  {key:'w_miracle',label:'Ultime: Miracle'},
  {key:'r_perfect_duality',label:'Ultime: Dualité'},
  {key:'e_absolute_harmony',label:'Ultime: Harmonie'},
  {key:'a_zenith_arrow',label:'Ultime: Zénith'},
  {key:'ni_silent_assassin',label:'Ultime: Assassinat'},
  {key:'ro_fault_breaker',label:'Ultime: Casse-Faille'},
  {key:'ar_artillery_barrage',label:'Ultime: Barrage'},
  {key:'a_arrow_rain',label:'Pluie de flèches'},
  {key:'n_flame_wave',label:'Stage: Vague de Flammes'},
  {key:'__qa_multi_target',label:'Stage QA: Multi-cibles'},
  {key:'__qa_support_group',label:'Stage QA: Soin de groupe'}
];
async function playStageQaScenario(actionKey){
  if(G.busy||G.over)return;
  qaPrepareCombat();
  if(actionKey==='__qa_multi_target'||actionKey==='__qa_support_group'){
    const owner=aliveUnits('player')[0]; if(!owner)return;
    const foes=aliveUnits('foe').slice(0,3);
    const allies=aliveUnits('player').filter(u=>u!==owner).slice(0,2);
    const targets=actionKey==='__qa_multi_target'?foes:[owner,...allies];
    if(!targets.length)return;
    const spec={key:actionKey,name:actionKey==='__qa_multi_target'?'QA Multi-cibles':'QA Soin groupe',ap:1,type:actionKey==='__qa_multi_target'?'mag':'heal',offensive:actionKey==='__qa_multi_target',support:actionKey==='__qa_support_group',heal:actionKey==='__qa_support_group',range:[1,4],radius:2,self:false,targetMode:actionKey==='__qa_multi_target'?'enemy':'ally'};
    if(spec.ap>owner.ap)owner.ap=spec.ap;
    const cx=actionKey==='__qa_multi_target'?(foes[0]?.gx??owner.gx):owner.gx, cz=actionKey==='__qa_multi_target'?(foes[0]?.gz??owner.gz):owner.gz;
    await executeAction(owner,spec,cx,cz);
    return;
  }
  // a skill nobody here owns plays from the first unit of its side, so every action can be checked
  const owner=actionKey==='attack'?qaMotionUnit():G.units.find(unit=>unit.alive&&Array.isArray(unit.skills)&&unit.skills.includes(actionKey))||aliveUnits(/^(enemy|boss)_/.test(actionKey)?'foe':'player')[0];
  if(!owner||!owner.alive){ console.warn('[Stage QA] Aucune unité vivante ne possède',actionKey); return; }
  const enemyTeam=owner.team==='player'?'foe':'player';
  const target=aliveUnits(enemyTeam)[0]||aliveUnits(owner.team).find(unit=>unit!==owner);
  if(!target){ console.warn('[Stage QA] Aucune cible disponible pour',actionKey); return; }
  const ogx=inBounds(target.gx-1,target.gz)?target.gx-1:(inBounds(target.gx+1,target.gz)?target.gx+1:owner.gx);
  placeUnit(owner,ogx,target.gz,true);
  const spec=actionKey==='attack'?getSpec(owner,'attack',0,0):getSpec(owner,actionKey);
  if(spec.ap>owner.ap)owner.ap=spec.ap;
  await executeAction(owner,spec,spec.self?owner.gx:target.gx,spec.self?owner.gz:target.gz);
}
function mountQaControls(){
  if((!QA_ENABLED&&!STAGE_QA_ENABLED)||byId('qa-combat-controls'))return;
  const controls=document.createElement('aside');
  controls.id='qa-combat-controls';
  controls.setAttribute('aria-label','Outils QA de combat');
  const legacyButtons=QA_ENABLED?'<div><button type="button" data-qa="prepare">Auto-déployer</button><button type="button" data-qa="victory">Victoire</button><button type="button" data-qa="clear-wave" title="QA : met à terre les ennemis restants par le chemin normal de fin de vague">Vaincre la vague</button><button type="button" data-qa="defeat">Défaite</button></div>':'';
  const stageButtons=STAGE_QA_ENABLED?'<div>'+STAGE_QA_ACTIONS.map(a=>'<button type="button" data-stage-qa="'+a.key+'">'+a.label+'</button>').join('')+'</div>':'';
  controls.innerHTML='<b>QA combat</b><span>Session isolée</span>'+legacyButtons+stageButtons;
  if(QA_ENABLED){
    controls.querySelector('[data-qa="prepare"]').onclick=()=>qaPrepareCombat();
    controls.querySelector('[data-qa="victory"]').onclick=()=>{ if(!G.over){ qaPrepareCombat(); winWave(); } };
    // QA only (set 1.19.0): knocks out the remaining enemies, then the normal end check brings in a guardian's next wave.
    controls.querySelector('[data-qa="clear-wave"]').onclick=()=>{ if(!G.over&&!G.busy&&G.round>0){ for(const u of aliveUnits('foe')){ u.hp=0; void knockOut(u,null); } checkEnd(); } };
    controls.querySelector('[data-qa="defeat"]').onclick=()=>{ if(!G.over){ qaPrepareCombat(); endGame(false); } };
  }
  if(STAGE_QA_ENABLED){
    controls.querySelectorAll('[data-stage-qa]').forEach(btn=>{ btn.onclick=()=>playStageQaScenario(btn.dataset.stageQa); });
  }
  document.body.appendChild(controls);
}

// ============================= INIT & BOOT =============================
async function initGame(){
  G.inv=CAMPAIGN_MODE?{...CAMPAIGN_INVENTORY}:{potion:3,ether:1,antidote:2,bomb:2}; G.wave=1; G.phase=1; G.supportsUsed=new Set(); G.round=0; G.over=false; G.itemsUsedTotal=0;
  await buildWorld(); makeBlobTex(); makeBaseTex(); makeTileTex(); buildSelectors(); buildCursor(); spawnUnits();
  initHud();
  logMsg(CAMPAIGN_MODE?COMBAT_OBJECTIVE:'Préparez votre formation, puis lancez la bataille.');
  if(CHARACTER_SYSTEM_V2_QA){
    G.mode='idle'; G.deployedUnits=G.units.filter(unit=>unit.team==='player'); refreshTurnbar();
    const units=G.units.map(unit=>{
      const visual=unit.strategicVisual;
      const visibleHeight=visual?(visual.alphaBoundsPx.bottom-visual.alphaBoundsPx.top)*visual.worldUnitsPerPixel:0;
      const baselineError=visual?Math.abs(unit.spr.position.y+unit.spriteHeight*(0.5-visual.anchor.y/visual.sourceSizePx.height)):null;
      return {unitId:unit.strategicVisualUnitId,src:visual?.src||null,scaleFamily:visual?.scaleFamily||null,worldUnitsPerPixel:visual?.worldUnitsPerPixel||null,scaleCorrection:visual?.scaleCorrection||null,visibleWorldHeight:visibleHeight,baselineError,spriteScaleY:unit.spr.scale.y,usesFullPortraitAsMapSprite:Boolean(visual&&visual.src===unit.portrait)};
    });
    window.__CHARACTER_SYSTEM_V2_STRATEGIC_PROOF__={status:units.length===3&&units.every(unit=>unit.src&&unit.scaleCorrection===1&&unit.baselineError<=0.000001&&!unit.usesFullPortraitAsMapSprite)?'PASS':'FAIL',units};
    document.body.dataset.characterSystemV2StrategicReady='true';
  }else{
    startDeployment();
  }
  mountQaControls();
  if(!CHARACTER_SYSTEM_V2_QA){showTutorial();showBossTutorial();}
}


function buildLabPlaybackContext(){
  return {
    vfxSystem:combatVfxSystem,
    buildContext:(actionKey)=>{
      const action=getLabAction(actionKey);
      if(!action)return null;
      qaPrepareCombat();
      const source=aliveUnits('player')[0]||aliveUnits()[0];
      if(!source)return null;
      const target=aliveUnits('foe')[0]||aliveUnits('player')[1]||source;
      const cx=target.size>1?bossCenterGX(target):target.gx, cz=target.size>1?bossCenterGZ(target):target.gz;
      return makeActionVfxContext(source,[target],cx,cz,{key:actionKey,ap:1});
    },
    buildStageContext:async(actionKey,playVfx)=>{
      const action=getLabAction(actionKey);
      if(!action)return false;
      if(G.busy||G.over)return false;
      qaPrepareCombat();
      const isEnemy=action.ownerType==='ENEMY'||action.ownerType==='BOSS';
      const sourceTeam=isEnemy?'foe':'player';
      const source=aliveUnits(sourceTeam)[0]||aliveUnits()[0];
      if(!source)return false;
      const targetTeam=isEnemy?'player':'foe';
      const target=aliveUnits(targetTeam)[0]||aliveUnits('player')[1]||source;
      if(!target)return false;
      const skill=SKILL_MAP.get(actionKey);
      const spec={key:actionKey,name:action.displayName,ap:action.apCost??1,type:skill?.type,offensive:skill?.offensive,support:skill?.support,self:skill?.self,radius:skill?.radius,range:skill?.range,mode:skill?.mode,dest:skill?.dest,targetMode:skill?.targetMode,healPercent:skill?.healPercent,flatHeal:skill?.flatHeal,apRestore:skill?.apRestore,cure:skill?.cure,status:skill?.status,shape:skill?.shape,effects:skill?.effects};
      const cx=target.size>1?bossCenterGX(target):target.gx, cz=target.size>1?bossCenterGZ(target):target.gz;
      G.busy=true;
      let stageOpened=false;
      try{
        await presentActionEnter(source,[target],spec,{forceSpotlight:true});
        stageOpened=Boolean(G.spotlight);
        const context=makeActionVfxContext(source,[target],cx,cz,spec);
        await playVfx(context);
      }finally{
        if(stageOpened)await presentActionExit();
        G.busy=false;
      }
      return true;
    },
  };
}
async function main(){ applyGraphics(); disposeMotionPreference=onReducedMotionChange(applyGraphics); buildSprites(); await preloadExternalSprites(); await initGame(); bindInput(); disposeVfxComposerPanel=installVfxComposerPanel({enabled:VFX_LAB_ENABLED,playback:VFX_LAB_ENABLED?buildLabPlaybackContext():undefined}); installUnitMotionWorkbench({enabled:MOTION_QA_ENABLED,play:playQaMotionScenario,reset:resetQaMotion}); bloom.enabled=!REDUCED_GRAPHICS; tiltPass.enabled=!REDUCED_GRAPHICS; await prepareCombatGraphics(); animate(); dom.loading.style.display='none';
  // DEV QA: expose published VFX resolver functions for Playwright testing
  // Read-only helpers are always available; mutation helpers are DEV-gated.
  const _DEV_QA=VFX_LAB_ENABLED||QA_ENABLED||STAGE_QA_ENABLED;
  const _qaHelpers={
    getEnemyScreenPositions:()=>{
      const positions=[];
      for(const u of G.units){
        if(u.team==='foe'&&u.alive&&u.grp){
          const pos=u.grp.position.clone();
          pos.y+=0.5;
          pos.project(camera);
          const canvas=renderer.domElement;
          const rect=canvas.getBoundingClientRect();
          positions.push({
            name:u.name,
            gx:u.gx,gz:u.gz,
            screenX:rect.left+(pos.x*0.5+0.5)*rect.width,
            screenY:rect.top+(-pos.y*0.5+0.5)*rect.height,
          });
        }
      }
      return positions;
    },
    getActiveUnitName:()=>{const u=G.active;return u?u.name:'';},
    getGameMode:()=>G.mode,
    isGameBusy:()=>G.busy,
    getNearestEnemyScreenPosition:()=>{
      const u=G.active;
      if(!u||!u.grp)return null;
      const enemies=G.units.filter(e=>e.team==='foe'&&e.alive&&e.grp);
      if(!enemies.length)return null;
      let best=null,bestD=Infinity;
      for(const e of enemies){
        const d=Math.abs(u.gx-e.gx)+Math.abs(u.gz-e.gz);
        if(d<bestD){bestD=d;best=e;}
      }
      if(!best)return null;
      const pos=best.grp.position.clone();
      pos.y+=0.5;
      pos.project(camera);
      const canvas=renderer.domElement;
      const rect=canvas.getBoundingClientRect();
      return{name:best.name,gx:best.gx,gz:best.gz,distance:bestD,screenX:rect.left+(pos.x*0.5+0.5)*rect.width,screenY:rect.top+(-pos.y*0.5+0.5)*rect.height};
    },
    getCellScreenPosition:(gx,gz)=>{
      const pos=new THREE.Vector3(wX(gx),tileTop(gx,gz)+0.1,wZ(gz));
      pos.project(camera);
      const canvas=renderer.domElement;
      const rect=canvas.getBoundingClientRect();
      return{screenX:rect.left+(pos.x*0.5+0.5)*rect.width,screenY:rect.top+(-pos.y*0.5+0.5)*rect.height};
    },
  };
  if(_DEV_QA){
    if(import.meta.env.DEV&&QA_ENABLED){
      _qaHelpers.inspectStatusAnchorsForQa=()=>G.units.map(u=>{
        const anchor=statusBadgeAnchorY(u),gap=statusAnchorGap(u.size);
        const project=y=>worldToScreen(u.grp.position.clone().add(new THREE.Vector3(0,y,0)));
        const badge=u.statusIndicatorGroup?.userData.carouselSprite;
        const intent=u.bossIntentBadge;
        const top=project(anchor-gap),indicator=project(anchor),badgeBottom=badge?.visible?project(anchor-(badge.scale.y||0)*.5):null;
        const sourceHeight=u.statusVisibleBounds?.sourceSizePx.height||1;
        const bottomRatio=u.statusVisibleBounds?0.5-u.statusVisibleBounds.alphaBoundsPx.bottom/sourceHeight:-0.5;
        const actorBottom=project(u.spr.position.y+u.spriteHeight*Math.abs(u.spr.scale.y)*bottomRatio);
        return{id:u.campaignId||u.combatPoseUnitId||u.name,name:u.name,team:u.team,portrait:u.portrait,
          ap:u.ap,hasStartedTurn:Boolean(u._hasStartedTurn),exhausted:isExhausted(u),statuses:{...u.statuses},
          boundsSource:u.statusVisibleBounds?'CombatPoseRegistry.prepare':'geometric fallback',
          spriteHeight:u.spriteHeight,scaleY:u.spr.scale.y,visualPresenceScale:u.visualPresenceScale,
          actorTopY:top.y,actorBottomY:actorBottom.y,actorVisibleHeightPx:actorBottom.y-top.y,indicatorCenterY:indicator.y,
          badgeBottomY:badgeBottom?.y??null,visibleGapPx:badgeBottom?top.y-badgeBottom.y:null,
          intentCenterY:intent?.visible?project(intent.position.y).y:null,
          screenClipped:indicator.y<0||indicator.y>innerHeight};
      });
      _qaHelpers.showStatusForShellQa=(identity,status='burn',turns=2)=>{
        const u=G.units.find(unit=>[unit.name,unit.campaignId,unit.combatPoseUnitId,unit.portrait].some(value=>typeof value==='string'&&value.includes(identity)));
        if(!u||!STATUS[status])return{error:'Unknown unit or status'};
        u.statuses[status]=turns; syncStatusIndicators(u,_t); refreshPanel(u);
        return{ok:true,unit:u.name,status};
      };
      _qaHelpers.stageRealExhaustionForQa=()=>{
        const u=G.active;
        if(!u||!u._hasStartedTurn)return{error:'No participating active unit'};
        u.ap=0; syncStatusIndicators(u,_t); refreshPanel(u);
        return{ok:true,unit:u.name,ap:u.ap,exhausted:isExhausted(u)};
      };
      _qaHelpers.showBossIntentForShellQa=(identity)=>{
        const u=G.units.find(unit=>[unit.name,unit.combatPoseUnitId,unit.portrait].some(value=>typeof value==='string'&&value.includes(identity)));
        if(!u||(!u.boss&&!u.elite))return{error:'Unknown boss or elite'};
        u._bossIntentPreview='charge'; syncBossIntentPresentation(u,_t);
        return{ok:true,unit:u.name};
      };
    }
    _qaHelpers.swapDeployedUnitForQa=(removeName,addName)=>{
      if(G.mode!=='deploy')return{error:'Not in deploy phase'};
      const removed=G.deployedUnits.find(u=>u.name===removeName);
      if(!removed)return{error:'Unit not deployed: '+removeName};
      const cell=removed.cell();
      removeUnit(removed);
      const def=G.rosterDefs.find(d=>d.name===addName);
      if(!def)return{error:'Roster unit not found: '+addName};
      const id=def.campaignId||def.name;
      G.selectedDeployId=id;
      const nu=deployUnit(cell.gx,cell.gz,id);
      if(!nu)return{error:'Could not deploy: '+addName};
      drawDeployZone(); openDeployMenu();
      return{ok:true,removed:removeName,added:addName};
    };
    // FX gallery: plays a preset's recipe from the first hero onto the first foe at a chosen weight.
    _qaHelpers.fxPreview=(presetId,power={},area=0)=>{
      const source=G.units.find(u=>u.alive&&u.team==='player'),target=G.units.find(u=>u.alive&&u.team==='foe');
      if(!source||!target)return null;
      const preset=getVfxPreset(presetId),recipe=resolveFxRecipe(presetId,preset?.tags||[]);
      const point=target.grp.position.clone();
      // `area` > 0: the cells within that many steps of the target, as an AoE would pass them
      const cells=[];
      if(area>0){ for(let gx=target.gx-area;gx<=target.gx+area;gx++)for(let gz=target.gz-area;gz<=target.gz+area;gz++)if(inBounds(gx,gz)&&Math.abs(gx-target.gx)+Math.abs(gz-target.gz)<=area)cells.push(new THREE.Vector3(wX(gx),tileTop(gx,gz),wZ(gz))); }
      const playback=fxDirector.play(recipe,{source:fxUnitRef(source),targets:[fxUnitRef(target)],point,cells:cells.length?cells:[point.clone()],power,field:fxField()});
      return {impactTime:playback.impactTime,duration:playback.duration,weight:playback.weight};
    };
    _qaHelpers.stagePlay=(key)=>playStageQaScenario(key);
    // Boss check: the action of a large foe, from where it really stands, onto a real hero.
    _qaHelpers.playFromFoe=async(key,target=0)=>{
      qaPrepareCombat();
      for(let i=0;G.busy&&i<120;i++)await wait(.25);
      const owner=aliveUnits('foe').find(unit=>unit.size>1)||aliveUnits('foe').find(unit=>unit.elite)||aliveUnits('foe')[0],mark=aliveUnits('player')[target]; if(!owner||!mark||G.busy||G.over)return null;
      // 'fury' plays the Fury strike exactly as furyStrike builds it (set 1.21.0), for the camera check.
      const spec=key==='attack'?getSpec(owner,'attack',0,0):key==='fury'?{...getSpec(owner,'attack',0,0),ap:0,fury:true}:getSpec(owner,key);
      G.active=owner; owner.ap=Math.max(owner.ap,spec.ap); mark.hp=mark.maxhp;
      await executeAction(owner,spec,spec.self?owner.gx:mark.gx,spec.self?owner.gz:mark.gz);
      return {owner:owner.name,target:mark.name};
    };
    // Hero check: any action through the real combat path (movement included), aimed at a foe, an ally or a free tile.
    _qaHelpers.playHero=async(key,aim='foe',ownerName=null)=>{
      qaPrepareCombat();
      for(let i=0;G.busy&&i<120;i++)await wait(.25);
      const heroes=aliveUnits('player'),owner=heroes.find(unit=>ownerName?unit.name===ownerName:(unit.skills||[]).includes(key))||heroes[0],foe=aliveUnits('foe')[0],ally=heroes.find(unit=>unit!==owner);
      if(!owner||!foe||G.busy||G.over)return null;
      const spec=key==='attack'?getSpec(owner,'attack',0,0):key.startsWith('item:')?itemSpec(key.slice(5)):getSpec(owner,key);
      if(key.startsWith('item:'))G.inv[spec.itemId]=Math.max(1,G.inv[spec.itemId]||0);
      const mark=aim==='ally'?ally:foe; if(!mark)return null;
      const free=gx=>inBounds(gx,mark.gz)&&isFreeSkillTile(gx,mark.gz);
      if(aim!=='free'){ const beside=[mark.gx-1,mark.gx+1].find(free); if(beside!==undefined)placeUnit(owner,beside,mark.gz,true); }
      let cell={gx:mark.gx,gz:mark.gz};
      if(aim==='free')cell=rangeCells(owner,spec).filter(c=>isFreeSkillTile(c.gx,c.gz)).sort((a,b)=>Math.abs(b.gx-owner.gx)-Math.abs(a.gx-owner.gx))[0];
      if(!cell)return null;
      G.active=owner; owner.ap=Math.max(owner.ap,spec.ap); mark.hp=Math.max(1,Math.round(mark.maxhp*0.6));
      await executeAction(owner,spec,spec.self?owner.gx:cell.gx,spec.self?owner.gz:cell.gz);
      return {owner:owner.name,target:aim==='free'?null:mark.name};
    };
    // Skill gallery: plays a hero skill's real recipe through the combat path, from its owner onto real targets.
    _qaHelpers.fxSkill=(key,facing={})=>{
      const hostile=/^(enemy|boss|attack:)/.test(key),heroes=aliveUnits(hostile?'foe':'player'),foes=aliveUnits(hostile?'player':'foe');
      if(key.startsWith('attack:')){
        const recipe=enemyAttackFxRecipe(key.slice(7)),source=heroes[0],target=foes[0]; if(!recipe||!source||!target)return null;
        const point=target.grp.position.clone(),played=fxDirector.play(recipe,{source:fxUnitRef(source),targets:[fxUnitRef(target)],point,cells:[point.clone()],power:{ap:1}});
        return {impactTime:played.impactTime,weight:played.weight,owner:source.name,targets:1};
      }
      const def=SKILL_MAP.get(key); if(!def)return null;
      const owner=heroes.find(unit=>(unit.skills||[]).includes(key))||heroes[0];
      const foe=foes[facing.foe||0]||foes[0]; if(!owner||!foe)return null;
      const spec={...def,key,ap:def.ap},ally=heroes.find(unit=>unit!==owner)||owner;
      // 'mixed' stands an ally of the caster beside the foe, for skills that strike and heal with one blow.
      if(facing.mixed&&ally!==owner){ const gx=[foe.gx-1,foe.gx+1].find(x=>inBounds(x,foe.gz)&&isFreeSkillTile(x,foe.gz)); if(gx!==undefined)placeUnit(ally,gx,foe.gz,true); }
      const helpful=spec.support&&!spec.offensive,mark=spec.self?owner:helpful?ally:foe;
      const targets=(spec.self||helpful||spec.radius||spec.shape)?affectedUnits(owner,spec,mark.gx,mark.gz):[mark];
      const played=playActionFx(spec,owner,targets.length?targets:[mark],mark.gx,mark.gz);
      return played&&{impactTime:played.impactTime,weight:played.weight,duration:fxEngine.time,owner:owner.name,targets:targets.length};
    };
    // Frozen FX clock for exact-moment captures: fxFreeze(true), then fxAdvance(seconds) in 1/60 steps.
    _qaHelpers.unitVisuals=()=>G.units.map(u=>({name:u.name,alive:u.alive,vis:u.grp.visible,sprVis:u.spr?.visible,op:+(u.mat?.opacity??-1).toFixed(2),pos:u.grp.position.toArray().map(v=>+v.toFixed(2)),anim:u.pixel?.current??u.pixelRig?.clock?.name??u._pixelAnim??null}));
    _qaHelpers.spotlightState=()=>{ const shot=cameraDirector.shot; return {kind:G.spotlight?.kind??null,level:G.spotlight?.level??null,hold:Boolean(G.spotlight?.hold),fxTime:+fxEngine.time.toFixed(2),camera:cameraDirector.kind,moving:cameraDirector.moving,dist:+shot.dist.toFixed(3),height:+shot.height.toFixed(3),yaw:+shot.yaw.toFixed(3),vignette:+gradePass.uniforms.vig.value.toFixed(3),dim:+(G.arena?.dimLevel??1).toFixed(3),reduced:REDUCED_GRAPHICS,timeScale:G.timeScale||1}; };
    _qaHelpers.fxFreeze=(on=true)=>{ G.fxFrozen=Boolean(on); return G.fxFrozen; };
    _qaHelpers.fxInspect=()=>fxEngine.root.children.filter(o=>o.visible&&!o.isLight).map(o=>({type:o.type,order:o.renderOrder,pos:o.position.toArray().map(v=>+v.toFixed(2)),scale:o.scale.toArray().map(v=>+v.toFixed(2)),uniforms:o.material?.uniforms?Object.fromEntries(Object.entries(o.material.uniforms).filter(([,u])=>typeof u.value==='number').map(([k,u])=>[k,+u.value.toFixed(2)])):null}));
    _qaHelpers.fxAdvance=(seconds)=>{ const steps=Math.max(1,Math.round(seconds*60)); for(let i=0;i<steps;i++)fxEngine.update(seconds/steps); return fxEngine.activeCount; };
    _qaHelpers.restoreActiveUnitAp=()=>{
      const u=G.active;
      if(!u)return{error:'No active unit'};
      u.ap=u.maxap;
      u.movedThisTurn=false;
      return{ok:true,unit:u.name,ap:u.ap};
    };
    if(import.meta.env.DEV&&QA_ENABLED)_qaHelpers.showStatusForHudQa=(status='burn',turns=2)=>{
      if(!STATUS[status]||!Number.isInteger(turns)||turns<1||turns>9)return{error:'Invalid QA status'};
      const u=G.active;
      if(!u)return{error:'No active unit'};
      u.statuses[status]=turns;
      refreshPanel(u);
      return{ok:true,unit:u.name,status,turns};
    };
    if(import.meta.env.DEV&&QA_ENABLED)_qaHelpers.inspectPortraitForHudQa=(portrait)=>{
      const unit=G.units.find(u=>u.portrait===portrait);
      if(!unit)return{error:'Portrait is not in this encounter'};
      transientInspect(unit);
      return{ok:true,unit:unit.name,portrait:unit.portrait};
    };
    _qaHelpers.teleportActiveUnitNextToEnemy=()=>{
      const u=G.active;
      if(!u)return{error:'No active unit'};
      const enemies=G.units.filter(e=>e.team==='foe'&&e.alive);
      if(!enemies.length)return{error:'No enemies'};
      const nearest=enemies.reduce((best,e)=>{
        const d=Math.abs(u.gx-e.gx)+Math.abs(u.gz-e.gz);
        return(!best||d<best.d)?{enemy:e,d}:best;
      },null);
      const e=nearest.enemy;
      let tx=e.gx-1,tz=e.gz;
      if(u.team==='player'&&tx<2)tx=2;
      const c=cellAt(tx,tz);
      if(!c||!c.walkable){
        for(let r=1;r<=3;r++){
          for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
            if(Math.abs(dx)+Math.abs(dz)!==r)continue;
            const cc=cellAt(e.gx+dx,e.gz+dz);
            if(cc&&cc.walkable&&!cc.occupant){tx=e.gx+dx;tz=e.gz+dz;break;}
          }
        }
      }
      placeUnit(u,tx,tz,true);
      return{ok:true,unit:u.name,target:nearest.enemy.name,pos:{gx:tx,gz:tz}};
    };
  }
  Object.assign(window,{__publishedVfx:{isActionPublished,getPublishedDraft,getActiveRegistry,__devUpdateOverlay,__devClearOverlay},
    __qaHelpers:_qaHelpers});
}
function disposeCombatRuntime(){ if(_runtimeDisposed)return; _runtimeDisposed=true; combatAudio.dispose(); disposeMotionPreference(); if(_animationFrame)cancelAnimationFrame(_animationFrame); restoreUnitFocus(); for(const unit of G.units.slice()){killSpriteMotion(unit);disposeBossIntentPresentation(unit);} for(const texture of bossIntentBadgeTextures.values())texture.dispose(); bossIntentBadgeTextures.clear(); for(const handle of tweens.splice(0)){ if(!handle.settled){ handle.settled=true; handle.onCancel&&handle.onCancel(); } } cameraFeedback.clear(); disposeVfxComposerPanel(); combatVfxSystem.dispose(); fxEngine.dispose(); if(G.arena)G.arena.dispose(); if(screenFlashEl){ screenFlashEl.remove(); screenFlashEl=null; } dom.fx&&dom.fx.replaceChildren(); renderer.dispose(); }
window.addEventListener('pagehide',disposeCombatRuntime,{once:true});
window.addEventListener('error',()=>{ if(dom.loading&&dom.loading.style.display!=='none') dom.loading.innerHTML='<div style="color:#ff8a7a;max-width:540px;text-align:center;line-height:26px">Échec du chargement de Three.js.<br>Vérifiez votre connexion internet puis rechargez la page.<br><span style="color:#9fb0d0">La page doit être servie via un serveur local (http://), pas ouverte directement depuis le disque.</span></div>'; });
window.addEventListener('unhandledrejection',e=>console.error(e.reason));
function bootCampaign(message){
  combatAudio.initialize(message.presentationSessionId);
  COMBAT_ID=message.config.id; COMBAT_SCENE_ID=message.config.sceneId||'forest_route'; COMBAT_OBJECTIVE=message.config.objective; COMBAT_LABEL=message.config.encounterLabel;
  COMBAT_REWARDS=message.config.rewards; COMBAT_CHALLENGE=message.config.challenge||null;
  COMBAT_WAVES=Math.max(1,Math.min(2,Number(message.config.waves)||1));
  COMBAT_PHASES=Array.isArray(message.config.phases)?message.config.phases.slice(0,1):[];
  COMBAT_SUPPORTS=Array.isArray(message.config.supports)?message.config.supports.filter(support=>SKILLS[support.skillId]):[];
  MAX_PLAYER_UNITS=normalizeDeploymentLimit(message.config.maxPlayerUnits); CAMPAIGN_SQUAD=message.clan; CAMPAIGN_INVENTORY=message.inventory;
  PREFERRED_UNIT_IDS=message.preferredUnitIds; REQUESTED_REDUCED_GRAPHICS=message.reducedGraphics;
  QA_ENABLED=campaignParams.get('qa')==='1'&&message.devQa===true;
  MOTION_QA_ENABLED=QA_ENABLED&&campaignParams.get('motion')==='1';
  GRID_DEBUG_ENABLED=QA_ENABLED&&campaignParams.get('grid')==='1';
  QA_FULL_AP=QA_ENABLED&&message.qaFullAp===true;
  QA_DEPLOY_ALL=QA_ENABLED&&message.qaDeployAll===true;
  PLATEAU_FOE_FACTOR=plateauFoeFactor(message.plateauId);
  IS_BOSS_COMBAT=!!message.config.isBoss; BOSS_SPAWNED=false;
  ENCOUNTER_ENEMY_VISUAL_IDS=Array.isArray(message.config.enemyVisualIds)?message.config.enemyVisualIds:[];
  ENCOUNTER_BOSS_VISUAL_ID=message.config.bossVisualId||'';
  ENCOUNTER_ESCORT_VISUAL_IDS=Array.isArray(message.config.escortVisualIds)?message.config.escortVisualIds:[];
  main().then(()=>{ window.__BOOTED=true; window.parent.postMessage({type:'rpg-threejs:combat-initialized'},location.origin); }).catch(err=>{ console.error(err); dom.loading.innerHTML='<div style="color:#ff8a7a">Erreur : '+(err&&err.message||err)+'</div>'; });
}
if(CAMPAIGN_MODE){
  addEventListener('message',event=>{ if(event.source!==window.parent||event.origin!==location.origin)return;
    // OD-2026-11-05-B: reduced motion changed in the game's settings menu during the fight.
    const graphics=combatGraphicsMessageSchema.safeParse(event.data); if(graphics.success){ REQUESTED_REDUCED_GRAPHICS=graphics.data.reducedGraphics; applyGraphics(); if(dom.settings&&!dom.settings.classList.contains('hidden'))renderSettings(); return; }
    const parsed=combatInitializeMessageSchema.safeParse(event.data); if(parsed.success&&!window.__BOOTED)bootCampaign(parsed.data); });
  window.parent.postMessage({type:'rpg-threejs:combat-ready'},location.origin);
}else main().then(()=>{ window.__BOOTED=true; }).catch(err=>{ console.error(err); dom.loading.innerHTML='<div style="color:#ff8a7a">Erreur : '+(err&&err.message||err)+'</div>'; });
