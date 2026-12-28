// =====================================================================
//  RADIO — cada canal es una lista de videos de YouTube.
//  Cada código de 11 letras es un video: en youtube.com/watch?v=XXXXXXXXXXX
//  es lo que va después de "v=". Para agregar un tema, suma su código;
//  para quitarlo, bórralo. El orden da igual: la radio suena al azar.
//  Si un video deja de estar disponible, la radio pasa sola al siguiente.
// =====================================================================

const temas = t => t.trim().split(/\s+/);

window.RADIO = [
  {
    genero: "Rock",
    nota: "Clásico de los 60 y 70, los 90 y los 2000",
    temas: [
      // Años 60: The Doors, The Jimi Hendrix Experience, Cream, Rolling Stones, Beatles, Creedence, King Crimson, Aguaturbia
      ...temas(`_g_tuOS-iZ4 gdnzBNMfZfo AgHaGrZkkv4 7G2-FPlvY58 YPooVj7MQ6E kszS7vjA808 yIdN70UyGMU BXqPNlng6uI
        WGoDaYjdfSg rXwMrBb2x1Q TLV4_xaYynY C0XwPUFfFwE Z7K5VCCdOEM 35luFxHO5E0 _PVjcIO4MT4 0MCCvY2oD2w D73GE04-l5s STqIt30wt2M
        y_u1eu6Lpds sqNg8ui2sE8 -DQdB7dTm1A O4irXQhgMqg RbmS3tQJ7Os GgnClrx8N2k 45cYwDMibGo yYvkICbTZIQ
        7x60p7UNLnQ ZWijx_AgPiA L5V9nK7-OkM ZZMXrbjaeeg RD4TFzkY5F0 N4bFqW_eu2I RBxK3CcOQD8 2Ja4Fo7OJws ukgraQ-xkp4
        g8XiNKsKyVk m6XvTIxxUFY 5qhuvdYbK5c`),
      // Años 70: Led Zeppelin, Pink Floyd, Deep Purple, Black Sabbath, Queen, Bowie, AC/DC, The Clash, Neil Young
      ...temas(`QkF3oxziUI4 HQmmM_qwG4k y8OtzJtp-EM yBuub4Xe1mw zX_wwlIZ6ko PD-MdiUm1_Y TA9Rec1qAFQ vcIem-L398w w772GXG5LnE
        9_kqkZTZYrg o-tT62bpYlU yvO10AZUKaU 2N_xP67utPk -0kcet4aPpQ hjpF8ukSrvk HrxX9TBj2zY 44JBHuhJ_Oo d1pnTtaLXM0
        Q2FzZSBD5LE 0qanF-91aJo fJ9rUzIMcZQ l482T0yNkeo 89dGC8de0CA lXgkuM2NhYI ApHM1ct4tdM 09839DpTctU MQNRKX8GwPo
        TngViNw2pOo L0xLLPJ0bOw c7eB7Wns1-M DvxxdZpMFHg na47wMFfQCo fiH9edd25Bc JcW8VNwYvL0 2IqANXdQWBk 8A3HZvGN0qs AHcjjxYbgNM`),
      // Años 90: Nirvana, Red Hot Chili Peppers, Jamiroquai, Pearl Jam, Soundgarden, Rage Against the Machine, Radiohead
      ...temas(`hTWKbfoikeg vabnZ9-ex7o pkcJEvMcnEg n6P0SitRwy8 PbgKEjNBHqM fregObNcHC8 GLvohMXgcBo Mr_uHJPUlO8 YlUKcNNmywk
        mzJj5-lubeM rn_YodiJO6k 4JkIs37a2JE D-NvQ6VJYtE oMk1wBPiUIo 3WA6Y5uJB7g iVOzVE_g5kk ifKk6Iim0pU BrHrZmpCGrI
        qM0zINtulhM CxKWTzr-k6s 3mbBbFH9fAg ySzrJ4GRF7s TAqZb52sgpU Nco_kh8xJDs bWXazVhlyxQ 3L4YrGaR8E4 BbbWzMGSUuE
        XFkzRNyygfk bx1Bh8ZvH84 SSbBvKaM6sk eBG7P-K-r1Y 4aeETEoNfOg 02K82uw4lio m3M6q4w7wO0 EPfmNxKLDG4 F_HoMkkRHv8
        tAGnKpE4NCI fT5t8Td9T44`),
      // Años 2000 en adelante: Queens of the Stone Age, The Black Keys, Arctic Monkeys, White Stripes, Strokes, Audioslave
      ...temas(`s88r_q7oufE DcHKOC64KnE hGRqnNEOpe0 BZBKi2AyhaY 6v4JDjvy-0E gPnxNFx5pwI a_426RiwST8 6yCIDkFI7ew mpaPBCBjSVc
        TLSpj7q6_mM bpOSxM0rNPM VQH8ZTgna3Q pK7egZaT3hs ma9I9VBKPiw qU9mHegkTc4 6366dxFf-Os JnfyjwChuNU 8DyziWtkfBw
        yuFI5KSPAt4 Sb5aq5HcS1A 0J2QdDbelmY TOypSnKFHrE b8-tXG8KrWs GhCXAiNz9Jo cKyG1dRoDlA 7QU1nvuxaMA UroPqMsr3UU
        Pgum6OT_VH8 qI-95cTMeLM ShCRN3tFy80 gGdGFtwCNBE Qm5daqD4Xzo`),
      // Incorporados el 25-12-2026: Queens of the Stone Age, Jack White, Los Jaivas, Aguaturbia,
      // All Them Witches, King Gizzard & The Lizard Wizard, Rival Sons (dos temas)
      ...temas(`eAOIpDUDGX4 ru5afNNSPeU D_Jjc7CGTug Ggh6zDcGSUk GBdL6hMKJYM lkZd2lBQb2c FvwaWD9PBqc WnEZzLSPNZY`),
      // Incorporados el 27-12-2026: Shocking Blue (dos temas), Jefferson Airplane, The Beatles, Nirvana, Red Hot Chili Peppers
      ...temas(`8LhkyyCvUHk y-eWMYe-ss8 a-C9pUGszsw A_MjCqQoLLA QECJ9pCyhns OM9uMJWtNww`),
      // Incorporados el 28-12-2026: The Doors, Pink Floyd, Led Zeppelin
      ...temas(`exs6GO2bvjE 7jMlFXouPk8 sSPt7a25R4A`),
    ],
  },
  {
    genero: "Electrónica",
    nota: "Techno, tech house, house y melódico",
    // Selección hecha a partir de las listas de YouTube de José: «tecno para estudiar», «work», «Music» y «Dance»
    // Incorporados el 25-12-2026 (última línea): Boris Brejcha, ARTBAT (dos temas), Rafa Barrios, Boris Brejcha con Deniz Bul,
    // The Chemical Brothers (remix de ARTBAT), Justice y Matteo Dentone
    temas: temas(`
      zwzyyquVXg4 pK4Vwz8hfCk w-C_6SeE4-w JX_i2So2E6w oee_1wpJeaE 2ESdD_6fltI kT6mc2vEp2M Mat6pN026kU TpKLA-sPA6s pPnWTZlJEgc
      HNkfAjBjqdI tf0jC8_rWA4 Gh__xf98RjY Q-WV9Fzq7y0 7XkUARNUP2I 2WjIITY-Kwo Qlbi-cNCqSE 488paN09KiE yYIJuFFJd7Q yCwzA8XNBrg
      f5i7yvgzPUU VWQ-e0qXX0M xAgv1mAyxr8 KSgKKSny0Qo f3onSYwTsq4 LRPGqNeav_M VSaGPWDWeG0 ycLhVW12Ld0 YYI5XZAYS_w RbL9kyHMjHc
      tS_LVLMurXI cqBjAjumna0 u_OA9akjbcY N93eRfYQkMA alsxfR4cs94 HXgieD5f6pE 61Xz-5x2qwk jmrHIBKf2Ak c5NFTLUbSs4 d9FbCb7f-pU
      wWrv3t58EFg lrB8aC5nRJU OHHF1PLH7Gw 6YCicSIGtxM IbmrfjbOa3M VtqVaCZieEs fqyIhBN_DHc gPns7KqaDBw 3U_U5A9U-qE 9Zmd_o3RxtE
      fVL1NxraxWw KDxJlW6cxRk dMYXYVCui4k frinaR32DLM 8dLtKVV2S3M CZVMk2aYb-w jAC7mYKIKog Wx3p_oepEY8 5FaguXmE57Y arMsdpZTn3Q
      HIZSGYu71WE tGUcbAi6cyU ooGf0F5_id0 0mQMgRXiUbo NJi8BG-ke1E 50zeHzEwgoI 7mTwK8dmMWY fx0_SLOt-MU YgkogF0o-kE OKzTxekXoko
      KQrCC_DWQwc mpriuOhwU3c Y-eNJzWuKGE hXE82dk3PXQ 5SkLlXN1DUk -7h5FQ8AJSk SAzeIJkTJsc SlceWHUSlqg 5DR1iatHq5s ZA2JknKrCbM
      ZKlyueZ3sbw -FHPfevg-zM Bs0VzJtD_cA x674JblelJc w4E29j6R2FM diZqy6lxZFc gd8TjG9KRGM 8gDSE59jWRc W-xD8tBJjEE 2y1VLfcHCbY
      ApED1X204_Y FQlAEiCb8m0 54fea7wuV6s VYiUGz3oaAY pU325ScbAVw jSW6pZDwnds Pgxb3WbBx5Q no1vf854aUc H2EEPoTDOoU Tm4fjyvQYls
      E0Nfw2KNKag hO4di2Y-WWM Ub_uFPW-9IY TYaLOurqIv0 XVC0Ft8Vbpo 0h7T_LzuAVI sizTJBm_xgY eCysSGt7NWA 4HrPMiV32Io 7vC4aQw-S6E
      h7qTI6Njp9g jdsBWUw6o3U ZB7IDLmp1Qs UYOb37KRFqk N5kLzciiutc gJ5YaApfSdQ j3TgIlhTcaA zLP_BhoEPO4 olGbRdlB5ik 1dp7XVQ_WIs
      m7urTU5rzTg enRSYiQcbKk rvk_dRgPWgA pYK2HbZgvqo 74U010rakmc b2RcZQNMy5s L5w9h6sR5x8 -YsXYeC80xY sLK0WTTYdv4 Tx9zMFodNtA
      GG5ebyJPTtE jDi7oAUg0M8 nwIqTTRSjKg EuqvLiB7i7g vNLxGc3o0Yc pGBDEkQ69BA YXipY-42KQc 4UoK_ue1CFM ZV3tIc9g0ZE 2f_62QfrPTk
      lOhnYp6Zbg4 QcTLn2h1gp0 Y1oYV4LDeqE T_z9SltlzFw _TC015vZyWw EhWksj9QhvM Rea-p_oUr_U -1kwo8LPizw YQIctq9hZSM Hv87T9QbbI8
      c-MLuf2cnRw vgp-3ZQjw94 Yia1nnuB1wY b7Je3UhhD9k lYXDBq7meY8 UYDTWVKfZp0 hu-JpqAtumY gGBu1wn1crA PfPFbob9_HE 3_Z0TDhp3e8
      kIQzCb_8Uh4 hqskQ0meMy8 p-kCT9R1wlg 8Vdfn8wO2FE yLg5BKCUH60 4PnFryaCC1c nCD1YG6o51g 4LpMgXJcb4c nZ7QF9FnjEk XLfHTHBRY-Q
      ena3Z5a4oic 0eHxjVFAkq4 OCSnTa_zQtc Ig45r1S4pYw C2IdfqB9b2E xqZ5XYHb8tM lL6-1PnEaUg 7w93eMxlMZI JMHmcyLx2sQ DZM2WmncAQQ
      54dNdhX30mg ixHXd0_2I8k TALSQqJkoV0 cUpFyjqbAzs uOXR4fYZRpQ UdZRljHkD-0 _-nq0F117Sk 3Ngzk9h247I LPsX1a0D048 J_tq-Se7RbM
      6Pwk3MFP454 PkjnajKlNns n55MkcGyqyY qNV1Zf70gXI qnbvHoWPoME NmirI1q7iqs pH0zGZ5LNow Kj4DDYJ8HJI s-UfdT2zOgA ijIYrIJA5Zg
      Hti85S3sSrM gL5d_xvdlPo S6BweQKJ44o ju3COcCc2bE 6okxuiiHx2w tveH9jg1FRA C67OoU7FRe8 ZzAGqatWcWY -9GeHM-ZXL4 HBgn-TC0BFk
      NVMci-uaQvI ISgE1NVlBZs 1g9xZbyV9vA jv40NnFI_dc qeNnpbLuVi8 Dh7Un_koFUc pgqJzcXVcnI I8_LeFJw1hA q-OqfmbAZmo 4yUY7ITLu6w
      l7o7wV9sVos JIZ9NKJpt2g pl0-M2CFn40 aydrwRqOc-g f97haAD5g9s ROUhlpsuj3I 6KgAy1BflqE SEQJgPvxTVs t-KKv9JrhDI tNjZnX3ew1Y
      uc-939kYSKU cjA_MLaaa7g CiFr2WJml74 3nQ28E855SE zBwGQMQjG2E rPOL6ycfjfI qlrFLS-U-ZU I2qX2LU_m2w ACgDUde9rV8 Lds5TenFRxs
      gchFn6qOpc0 MHE7QDjYsLI FZyDW6yeetw nAlR14DFO9w i4JGELfaDbA -LgJXiVKDQo _KztNIg4cvE w1eN8vyVFIM _raonMRuT54 127SsRNv-0s
      JuYc5vHwHwo 6ookgzRs67o itoFPTVz1f4 -YwHBnD3Ywg l4Kfsu1ozls THWeiq4z2Yw cTzplc9MoPU fdixQDPA2h0 -53sO8FqDhw CcLFabO9tqg
      1myVmc3mNtU O9ojWHG_hVw diHRG5ZQ9Oo m-aybxqwypQ 3spTjCMUBTc LpSBF6C5OGw K2lFQymILdQ fjX258XsDFM YjEZxIBt088 9QnELHa_2B0
      Aqy68yIsNOI MTaKzlncYkU LO2RPDZkY88 XMCL7cEm8hA ucjs1b2e1mo V8isZ81iB-0 uijFA9Qy3RQ FdA52-Jy7MM Ov9RdQj3sS4 N783R0yXpC8
      RvtnslshgOs lOAuAgJ-AOI z7q_XpiVLhY 5HbM_oVnTgc
      5pUqDIfrPaM 6_BdJlSq8Fw PpQbVaFpNRY 7EVu3eX747g tS1zHRkcQxg -XTVZCkIxNs JWxoRY7AFSw -0JWk5TQtMs`),
  },
];
