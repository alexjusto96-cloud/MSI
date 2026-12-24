/* English 2002 Mosby original: chapter and appendix starts verified on printed
   contents pp. xi–xiii in the user's scanned copy, PDF pages 15–17.
   Never convert Spanish maneuver page ranges via an unverified fixed offset. */
export const englishEdition={author:'Shirley Sahrmann',title:'Diagnosis and Treatment of Movement Impairment Syndromes',edition:'Mosby, 2002',contents:'xi–xiii'};
export const englishRegions={
 lumbar:{chapter:3,pages:'51–119',appendix:'110–119',exam:'264–327'},
 hip:{chapter:4,pages:'121–191',appendix:'176–191',exam:'264–327'},
 shoulder:{chapter:5,pages:'193–261',appendix:'246–261',exam:'328–366'}
};
export const englishLumbarPatterns={
 F:{chapter:3,mainStart:'103',caseStart:'105',appendix:'110–111',pdf:'128–129'},
 E:{chapter:3,mainStart:'88',caseStart:'91',appendix:'112–113',pdf:'130–131'},
 R:{chapter:3,mainStart:'93',caseStart:'96',appendix:'114–115',pdf:'132–133'},
 FR:{chapter:3,mainStart:'98',caseStart:'100',appendix:'116–117',pdf:'134–135'},
 ER:{chapter:3,mainStart:'74',caseStart:'84 y 87',appendix:'118–119',pdf:'136–137'}
};
export const editionSection=region=>englishRegions[region]||englishRegions.lumbar;
