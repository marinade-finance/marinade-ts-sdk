import { BN } from '@coral-xyz/anchor'
import { Marinade, MarinadeState, MarinadeUtils, web3 } from '..'

describe('MarinadeState.canonicalStakeAddress', () => {
  const marinadeStateAddress = new web3.PublicKey(
    '8szGkuLTAux9XMgZ2vtY39jVSowEcpBfFfD8hXSEqdGC'
  )
  const marinadeFinanceProgramId = new web3.PublicKey(
    'MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD'
  )
  const validatorVoteAddress = new web3.PublicKey(
    '26FuvLwZvqGNknUoDnvGL4yUE9563KtfHcR42AqxFK6Z'
  )

  it.each([
    [marinadeStateAddress, validatorVoteAddress, marinadeFinanceProgramId],
    [
      marinadeStateAddress,
      validatorVoteAddress.toBase58(),
      marinadeFinanceProgramId,
    ],
    [
      marinadeStateAddress.toBase58(),
      validatorVoteAddress.toBase58(),
      marinadeFinanceProgramId.toBase58(),
    ],
  ])(
    'preserves the canonical stake address for input set %#',
    async (state, vote, program) => {
      const pending = MarinadeState.canonicalStakeAddress(state, vote, program)
      expect(pending).toBeInstanceOf(Promise)
      const result = await pending
      expect(result).toBeInstanceOf(web3.PublicKey)
      expect(result.toBase58()).toBe(
        '7kX5vBqfP3r1ZQQ2tjz3x1nL3yFt517Tq1QQvBA2nkng'
      )
    }
  )

  it('rejects invalid address strings asynchronously', async () => {
    await expect(
      MarinadeState.canonicalStakeAddress(
        marinadeStateAddress,
        'not a vote address',
        marinadeFinanceProgramId
      )
    ).rejects.toThrow()
  })
})

describe('MarinadeState', () => {
  it('preserves the state, pool and validator addresses', async () => {
    const marinade = new Marinade()
    const account = marinade.marinadeFinanceProgram.program.account.state
    jest.spyOn(account, 'fetch').mockResolvedValueOnce({
      msolPrice: new BN(0),
      rewardFee: { basisPoints: 0 },
      maxStakeMovedPerEpoch: { basisPoints: 0 },
      withdrawStakeAccountFee: { bpCents: 0 },
      depositSolFee: { bpCents: 0 },
      depositStakeAccountFee: { bpCents: 0 },
      msolMint: web3.PublicKey.default,
      liqPool: {
        msolLeg: web3.PublicKey.default,
        lpMint: web3.PublicKey.default,
      },
    } as Awaited<ReturnType<typeof account.fetch>>)
    const state = await marinade.getMarinadeState()
    const vote = web3.PublicKey.default
    const addresses = await Promise.all([
      state.reserveAddress(),
      state.mSolMintAuthority(),
      state.mSolLegAuthority(),
      state.lpMintAuthority(),
      state.solLeg(),
      state.stakeDepositAuthority(),
      state.stakeWithdrawAuthority(),
      state.validatorDuplicationFlag(vote),
      state.canonicalStake(vote),
    ])
    expect(addresses.map(key => key.toBase58())).toEqual([
      'Du3Ysj1wKbxPKkuPPnvzQLQh8oMSVifs3jGZjJWXFmHN',
      '3JLPCS1qM2zRw3Dp6V4hZnYHd4toMNPkNesXdX9tg6KM',
      'EyaSjUtSgo9aRD1f8LWXwdvkpDTmXAW54yoSHZRF14WL',
      'HZsepB79dnpvH6qfVgvMpS738EndHw3qSHo4Gv5WX1KA',
      'UefNb6z6yvArqe4cJHTXCqStRsKmWhGxnZzuHbikP5Q',
      '4bZ6o3eUUNXhKuqjdCnCoPAoLgWiuLYixKaxoa8PpiKk',
      '9eG63CdHjsfhHmobHgLtESGC8GabbmRcaSpHAZrtmhco',
      '552vrVBgn7APgWZB4GzeHQ9a3JxSaKDsok6heyPWSqyD',
      'CGpxu7GXXzfXZb2ci16o2hvigkpuTFhgpvGzGCDzjj1Z',
    ])
  })

  it('getStakeStates', async () => {
    const marinade = new Marinade()
    const state = await marinade.getMarinadeState()

    const accountInfos: {
      pubkey: web3.PublicKey
      account: web3.AccountInfo<Buffer>
    }[] = [
      {
        account: {
          data: Buffer.from(
            'AgAAAIDVIgAAAAAANW0aj6LBKPbJQ/wTWTSoQgM4pWWci256Ye2TQjl8FVuAaQtLGkbornYeejJYw3kxRYbab8LmYo3X4irqaL1q7AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEClM1NCYixYJ/F511x003U5jAB5HWc+6vGBUWA4WISTCwRyggAAAACTAAAAAAAAAP//////////AAAAAAAA0D/YExAEAAAAAAAAAAA=',
            'base64'
          ),
          executable: false,
          lamports: 2190793099,
          owner: MarinadeUtils.STAKE_PROGRAM_ID,
          rentEpoch: 224,
        },
        pubkey: new web3.PublicKey(
          '6yWLeYR8RsBHGbAvUGQhsi72JEhn2sZAjY2jxjQPT5sC'
        ),
      },
    ]

    marinade.provider.connection.getProgramAccounts = jest
      .fn()
      .mockResolvedValueOnce(accountInfos)

    const stakeStates = await state.getStakeStates()

    expect(stakeStates).toMatchSnapshot()
  })
})
